# تدريب مودل مفتوح المصدر على Hugging Face (Prof Maroc AI)

هاد المجلد فيه الأدوات باش تدرب مودل مفتوح المصدر مجاني (بحال **Qwen 2.5 7B**) على المنهاج المغربي وترفعو على **Hugging Face**.

## الخطوة 1: استخراج الداتا من التطبيق
شغل الأمر التالي فـ المشروع باش يتصاوب ملف `training/prof_maroc_dataset.jsonl`:
```bash
npm run export-dataset
```

## الخطوة 2: التدريب المجاني على Google Colab (GPU T4)
1. افتح [Google Colab](https://colab.research.google.com/) واختار **Runtime -> Change runtime type -> T4 GPU**.
2. ارفع الملفين `training/prof_maroc_dataset.jsonl` و `training/train_hf_qwen.py`.
3. ثبت المكتبات:
   ```bash
   pip install unsloth datasets trl transformers accelerate bitsandbytes huggingface_hub
   ```
4. حط التوكن ديال Hugging Face (Write Token) واسم الـ Repo:
   ```bash
   export HF_TOKEN="hf_..."
   export HF_REPO_ID="username/prof-maroc-qwen2.5-7b"
   python train_hf_qwen.py
   ```

## الخطوة 3: ربط المودل مع التطبيق
في ملف `.env.local`، زيد هاد المتغيرات:
```env
AI_PROVIDER=huggingface
HF_API_TOKEN=hf_...
HF_MODEL=username/prof-maroc-qwen2.5-7b
```
أو خليه يخدم كـ Fallback تلقائي ملي يوصل Groq للحد (`429`).
