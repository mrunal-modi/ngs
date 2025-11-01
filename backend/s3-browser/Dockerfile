# HPC-Style S3 Browser
# Uses boto3 (AWS SDK) - same as HPC users would use
# No FUSE, no filesystem emulation - direct S3 API access

FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY app.py .

# Expose port
EXPOSE 8081

# Run with uvicorn
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8081"]
