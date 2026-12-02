FROM httpd:2.4-alpine

COPY public/ /usr/local/apache2/htdocs/
COPY integra-ssl.conf /usr/local/apache2/conf/extra/integra-ssl.conf
RUN echo "Include conf/extra/integra-ssl.conf" >> /usr/local/apache2/conf/httpd.conf