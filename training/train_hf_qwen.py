"""
Fine-tune Qwen2.5-7B-Instruct (Open Source) on the Prof Maroc AI curriculum dataset
and push the resulting model to Hugging Face Hub.

Recommended environment: Google Colab (Free T4 GPU, 16GB VRAM)
Install dependencies first:
  pip install unsloth datasets trl transformers accelerate bitsandbytes huggingface_hub
"""

import os
from datasets import load_dataset
from huggingface_hub import login
from unsloth import FastLanguageModel
from trl import SFTTrainer
from transformers import TrainingArguments

# 1. Configuration
BASE_MODEL = "unsloth/Qwen2.5-7B-Instruct-bnb-4bit"
DATASET_PATH = "prof_maroc_dataset.jsonl"
HF_REPO_ID = os.environ.get("HF_REPO_ID", "your-username/prof-maroc-qwen2.5-7b")
HF_TOKEN = os.environ.get("HF_TOKEN")  # Set your Hugging Face Write Token

if HF_TOKEN:
    login(token=HF_TOKEN)

# 2. Load 4-bit quantized open-source base model
model, tokenizer = FastLanguageModel.from_pretrained(
    model_name=BASE_MODEL,
    max_seq_length=2048,
    dtype=None,
    load_in_4bit=True,
)

# 3. Attach LoRA adapters (efficient training on free T4 GPU)
model = FastLanguageModel.get_peft_model(
    model,
    r=16,
    target_modules=[
        "q_proj", "k_proj", "v_proj", "o_proj",
        "gate_proj", "up_proj", "down_proj",
    ],
    lora_alpha=16,
    lora_dropout=0,
    bias="none",
    use_gradient_checkpointing="unsloth",
    random_state=3407,
)

# 4. Load & format chat dataset
raw_dataset = load_dataset("json", data_files=DATASET_PATH, split="train")

def format_prompts(batch):
    texts = [
        tokenizer.apply_chat_template(
            msgs, tokenize=False, add_generation_prompt=False
        )
        for msgs in batch["messages"]
    ]
    return {"text": texts}

dataset = raw_dataset.map(format_prompts, batched=True)

# 5. Train
trainer = SFTTrainer(
    model=model,
    tokenizer=tokenizer,
    train_dataset=dataset,
    dataset_text_field="text",
    max_seq_length=2048,
    dataset_num_proc=2,
    args=TrainingArguments(
        per_device_train_batch_size=2,
        gradient_accumulation_steps=4,
        warmup_steps=10,
        num_train_epochs=3,
        learning_rate=2e-4,
        fp16=True,
        logging_steps=5,
        optim="adamw_8bit",
        weight_decay=0.01,
        lr_scheduler_type="linear",
        seed=3407,
        output_dir="outputs",
    ),
)

trainer.train()

# 6. Save locally & push to Hugging Face Hub
model.save_pretrained("prof_maroc_lora")
tokenizer.save_pretrained("prof_maroc_lora")

if HF_TOKEN and "your-username" not in HF_REPO_ID:
    model.push_to_hub_merged(
        HF_REPO_ID,
        tokenizer,
        save_method="merged_16bit",
        token=HF_TOKEN,
    )
    print(f"Model pushed to https://huggingface.co/{HF_REPO_ID}")
else:
    print("Saved locally to ./prof_maroc_lora. Set HF_TOKEN and HF_REPO_ID to push to Hugging Face.")
