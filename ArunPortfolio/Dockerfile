FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd -m portfolio && mkdir /data && chown portfolio /data
COPY main.py schema.sql seed.json home.html editor.html ./
COPY static ./static
USER portfolio
ENV DATABASE=/data/site.db
VOLUME /data
EXPOSE 8000
CMD ["sh","-c","exec uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
