FROM python:3.10-slim

WORKDIR /app

# Install system dependencies for OpenCV and PyTorch
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1 \
    libglib2.0-0 \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy and install python dependencies
COPY ml/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy ML code and trained models
COPY ml ./ml

ENV PORT=8000
EXPOSE 8000

CMD ["sh", "-c", "cd ml && uvicorn api.model_server:app --host 0.0.0.0 --port $PORT"]
