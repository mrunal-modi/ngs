# Kubernetes Migration Guide

This project is designed to be Kubernetes-friendly with a single source of truth for configuration.

## Single Source of Truth: `secrets.yaml`

All sensitive credentials are stored in `backend/secrets.yaml`:
- VAST Management API password
- S3/VastDB endpoints and credentials

This approach makes Kubernetes migration straightforward.

## Current Docker Compose Architecture

```
backend/secrets.yaml (single source of truth)
    ↓
    ├─→ Trino entrypoint script reads and exports env vars
    ├─→ Jupyter mounts as /etc/vast/secrets.yaml
    ├─→ VAST API mounts as /app/secrets.yaml
    └─→ All services use same credentials
```

## Kubernetes Migration Path

### 1. Convert `secrets.yaml` to Kubernetes Secret

```bash
# Create Secret from file
kubectl create secret generic vast-credentials \
  --from-file=secrets.yaml=backend/secrets.yaml \
  --namespace=vast-demo
```

### 2. Mount as Volume in Deployments

**Trino Deployment:**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: trino
spec:
  template:
    spec:
      containers:
      - name: trino
        image: vastdataorg/trino-vast:429
        volumeMounts:
        - name: secrets
          mountPath: /etc/vast/secrets.yaml
          subPath: secrets.yaml
          readOnly: true
        - name: trino-config
          mountPath: /etc/trino
          readOnly: true
      volumes:
      - name: secrets
        secret:
          secretName: vast-credentials
      - name: trino-config
        configMap:
          name: trino-config
```

**Jupyter Deployment:**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: jupyter
spec:
  template:
    spec:
      containers:
      - name: jupyter
        image: your-registry/vast-jupyter:latest
        volumeMounts:
        - name: secrets
          mountPath: /etc/vast/secrets.yaml
          subPath: secrets.yaml
          readOnly: true
        - name: notebooks
          mountPath: /home/jovyan/work
      volumes:
      - name: secrets
        secret:
          secretName: vast-credentials
      - name: notebooks
        persistentVolumeClaim:
          claimName: jupyter-notebooks
```

### 3. Convert `config.yaml` to ConfigMap

```bash
# Create ConfigMap from file
kubectl create configmap vast-config \
  --from-file=config.yaml=backend/config.yaml \
  --namespace=vast-demo
```

Mount similarly:
```yaml
volumeMounts:
- name: config
  mountPath: /etc/vast/config.yaml
  subPath: config.yaml
  readOnly: true
volumes:
- name: config
  configMap:
    name: vast-config
```

## Benefits of This Approach

1. **Single Source of Truth**: All credentials in one place
2. **K8s Native**: Directly maps to Kubernetes Secrets/ConfigMaps
3. **No Environment Variable Sprawl**: No need to define dozens of env vars
4. **Easy Updates**: Update Secret → restart pods
5. **Portable**: Same pattern works in Docker Compose and Kubernetes

## Alternative: Environment Variables (Not Recommended)

If you prefer environment variables in K8s:

```yaml
env:
- name: VASTDB_ENDPOINT
  valueFrom:
    secretKeyRef:
      name: vast-credentials
      key: s3_endpoint
- name: VASTDB_ACCESS_KEY
  valueFrom:
    secretKeyRef:
      name: vast-credentials
      key: s3_access_key
# ... etc
```

However, this requires:
1. Converting YAML to individual secret keys
2. More verbose manifests
3. Duplication across deployments

## Migration Checklist

- [ ] Create Kubernetes namespace: `kubectl create namespace vast-demo`
- [ ] Create Secret from `secrets.yaml`
- [ ] Create ConfigMap from `config.yaml`
- [ ] Convert Docker Compose services to K8s Deployments
- [ ] Create Services for inter-pod communication
- [ ] Set up Ingress for external access (nginx → Ingress)
- [ ] Configure PersistentVolumeClaims for Jupyter notebooks
- [ ] Test Trino → VastDB connectivity
- [ ] Test Jupyter → Trino connectivity
- [ ] Configure resource limits/requests
- [ ] Set up monitoring and logging

## Production Considerations

1. **Secret Management**: Consider using external secret managers (Vault, AWS Secrets Manager)
2. **Network Policies**: Restrict pod-to-pod communication
3. **Resource Limits**: Set appropriate CPU/memory limits
4. **High Availability**: Multiple replicas for stateless services
5. **Storage**: Use appropriate StorageClass for PVCs
6. **TLS**: Configure TLS for all endpoints
