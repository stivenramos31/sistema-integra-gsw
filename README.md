# sistema-integra-gsw
Sistema Integra - Gestión de agendamiento y tracking para Industrias Futura (GSW)

# Sistema Integra — Industrias Futura (GSW)

Sistema web contenerizado para el agendamiento de medidas y tracking de producción, desarrollado en Express + TypeScript y servido mediante Apache con HTTPS (certificado autofirmado).

## Diagrama de Arquitectura (Fase 2)

```text
[Navegador / Cliente]
         │
         │  HTTPS (Puerto 8443)
         ▼
[Servidor Web Apache — Reverse Proxy + SSL/TLS]
         │
         │  Red interna Docker (HTTP Puerto 9000)
         ▼
[Contenedor sistema-integra (Express / TypeScript)]
         │
         ▼
[Almacenamiento local: data/datos.json]