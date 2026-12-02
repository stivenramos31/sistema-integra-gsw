FROM httpd:2.4-alpine

RUN apk add --no-cache openssl && \
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout /usr/local/apache2/conf/server.key \
    -out /usr/local/apache2/conf/server.crt \
    -subj "/C=SV/ST=SanMiguel/L=SanMiguel/O=IndustriasFutura/CN=localhost"

COPY integra-ssl.conf /usr/local/apache2/conf/extra/integra-ssl.conf
RUN echo "Include conf/extra/integra-ssl.conf" >> /usr/local/apache2/conf/httpd.conf