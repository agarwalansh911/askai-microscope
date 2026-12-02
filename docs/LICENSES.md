# Licence register — verify before selling

This is a checklist, not legal advice. A lawyer must review commercial use.

| Component | Version used | Licence / terms | Action |
|---|---|---|---|
| `qwen2.5vl:7b` | record ID/hash | Check the model card on Ollama/Hugging Face; Qwen sizes have different terms | Confirm commercial use and redistribution |
| `dcarrascosa/medgemma-1.5-4b-it:Q8_0` | if shipped | Google Gemma / health-AI terms may restrict use | Read card; do not ship unless approved |
| `nomic-embed-text` | if shipped | Check model card | Confirm |
| Ollama | container tag | MIT (verify) | Keep NOTICE |
| PyTorch / torchvision | 2.15.0 | BSD-style (verify) | Keep NOTICE |
| Cellpose | 4.2.1 | BSD-style / academic terms (verify) | Check commercial clause |
| OpenCV | opencv-python-headless | Apache 2.0 / OpenCV licence | Keep NOTICE |
| FastAPI / Starlette / uvicorn | see requirements | MIT / BSD | Keep NOTICE |
| scipy / scikit-image / reportlab / python-docx | see requirements | BSD / Apache / custom | Verify each |
| NVIDIA JetPack / L4T base image | R39 / 24.04 base | NVIDIA terms apply to drivers and base images | Review redistribution |

## Product wording

Keep **"AI suggestion — please verify with your teacher"** and
**"educational use, not diagnosis"** in the UI and exported reports. Do not
make medical claims in marketing or contracts.

## Student privacy

- Names, roll numbers, images and answers stay on the box (`data/db`, microscope gallery).
- Set a retention period with the school and provide `./clear-data.sh` to delete the AI ledger and cache.
- Do not send student data off-box unless the school has explicitly agreed.
- Get school/parent consent as required by local law.
