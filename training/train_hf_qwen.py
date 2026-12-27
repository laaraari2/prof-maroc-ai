
import os
from pathlib import Path

import torch
from datasets import load_dataset
from huggingface_hub import HfApi
from unsloth import FastLanguageModel
from trl import SFTTrainer, SFTConfig

# 1. Configuration
BASE_MODEL = "unsloth/Qwen2.5-7B-Instruct-bnb-4bit"

SCRIPT_DIR = Path(__file__).resolve().parent
DATASET_PATH = Path(
    os.environ.get(
        "DATASET_PATH",
        str(SCRIPT_DIR / "prof_maroc_dataset.jsonl")
    )
)

HF_REPO_ID = os.environ.get(
    "HF_REPO_ID",
    "your-username/prof-maroc-qwen2.5-7b"
)
HF_TOKEN = os.environ.get("HF_TOKEN")

MAX_SEQ_LENGTH = 2048
OUTPUT_DIR = "outputs"
LORA_DIR = "prof_maroc_lora"

# 2. Check dataset
if not DATASET_PATH.exists():
    raise FileNotFoundError(f"Dataset not found: {DATASET_PATH}")

raw_dataset = load_dataset(
    "json",
    data_files=str(DATASET_PATH),
    split="train"
)

if "messages" not in raw_dataset.column_names:
    raise ValueError("Dataset must contain a 'messages' column.")

if len(raw_dataset) == 0:
    raise ValueError("Dataset is empty.")

for i, example in enumerate(raw_dataset):
    messages = example["messages"]
    if not isinstance(messages, list) or len(messages) < 2:
        raise ValueError(f"Invalid messages format in example {i}")

print(f"Dataset loaded: {len(raw_dataset)} examples")

# 3. Load model
model, tokenizer = FastLanguageModel.from_pretrained(
    model_name=BASE_MODEL,
    max_seq_length=MAX_SEQ_LENGTH,
    dtype=torch.float16,
    load_in_4bit=True,
)

# 4. Add LoRA adapters
model = FastLanguageModel.get_peft_model(
    model,
    r=16,
    target_modules=[
        "q_proj",
        "k_proj",
        "v_proj",
        "o_proj",
        "gate_proj",
        "up_proj",
        "down_proj",
    ],
    lora_alpha=16,
    lora_dropout=0,
    bias="none",
    use_gradient_checkpointing="unsloth",
    random_state=3407,
)

# 5. Train
training_args = SFTConfig(
    output_dir=OUTPUT_DIR,
    max_length=MAX_SEQ_LENGTH,
    num_train_epochs=3,
    per_device_train_batch_size=1,
    gradient_accumulation_steps=8,
    warmup_steps=5,
    learning_rate=1e-4,
    fp16=True,
    bf16=False,
    logging_steps=1,
    save_strategy="epoch",
    save_total_limit=2,
    optim="adamw_8bit",
    weight_decay=0.01,
    lr_scheduler_type="linear",
    seed=3407,
    report_to="none",
)

trainer = SFTTrainer(
    model=model,
    tokenizer=tokenizer,
    train_dataset=raw_dataset,
    args=training_args,
)

trainer.train()

# 6. Save LoRA adapter locally
model.save_pretrained(LORA_DIR)
tokenizer.save_pretrained(LORA_DIR)

print(f"LoRA adapter saved to: {LORA_DIR}")

# 7. Upload adapter to Hugging Face
if HF_TOKEN and "your-username" not in HF_REPO_ID:
    api = HfApi(token=HF_TOKEN)

    api.create_repo(
        repo_id=HF_REPO_ID,
        repo_type="model",
        private=True,
        exist_ok=True,
    )

    api.upload_folder(
        folder_path=LORA_DIR,
        repo_id=HF_REPO_ID,
        repo_type="model",
    )

    print(f"Uploaded to: https://huggingface.co/{HF_REPO_ID}")
else:
    print("Adapter saved locally. Configure HF_TOKEN and HF_REPO_ID to upload.")
