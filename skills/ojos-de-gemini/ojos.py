# ojos.py: sube el vídeo a Gemini y le devuelve la respuesta a Claude
import os, sys, time
from google import genai

sys.stdout.reconfigure(encoding="utf-8")
src = sys.argv[1]
q = sys.argv[2] if len(sys.argv) > 2 else (
    "Describe el vídeo con marcas de tiempo: qué se ve, qué se dice y qué suena.")
model = os.environ.get("GEMINI_MODEL", "gemini-4-hydrogen")
client = genai.Client()  # usa GEMINI_API_KEY

if src.startswith("http"):
    video = {"type": "video", "uri": src}
else:
    f = client.files.upload(file=src)
    while not f.state or f.state.name != "ACTIVE":
        if f.state and f.state.name == "FAILED":
            sys.exit("Gemini no pudo procesar el vídeo")
        time.sleep(5)
        f = client.files.get(name=f.name)
    video = {"type": "video", "uri": f.uri, "mime_type": f.mime_type}

r = client.interactions.create(model=model,
    input=[video, {"type": "text", "text": q}])
print(r.output_text)
