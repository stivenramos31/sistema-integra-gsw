# Sistema Integra — Industrias Futura (GSW)

Plataforma web en alta disponibilidad para el agendamiento de visitas técnicas de medición y el tracking de producción en tiempo real de Industrias Futura. Integra Express/TypeScript, Apache/Nginx con HTTPS (mkcert) y un clúster de 3 nodos en Docker Compose.

## Diagrama de Arquitectura Final (Unidades 1, 2 y 3)

```text
[Navegador / Cliente]
         │
         │  HTTPS (Puerto 8443 — Certificado confiable mkcert)
         │  HTTP  (Puerto 8088 — Redirección 301 a HTTPS)
         ▼
[Balanceador Nginx (lb) — Único punto de entrada + TLS + Sitio estático]
         │
         │  Red privada Docker: clusternet (172.20.0.0/24)
         ├───────────────────┼───────────────────┐
         ▼                   ▼                   ▼
[nodo1: 172.20.0.11] [nodo2: 172.20.0.12] [nodo3: 172.20.0.13]
   Express + TS         Express + TS         Express + TS
 (USER node, :9000)   (USER node, :9000)   (USER node, :9000)