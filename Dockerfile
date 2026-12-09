FROM nginx:1.30.8-alpine

RUN apk upgrade --no-cache && apk add --no-cache curl

COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY public/ /usr/share/nginx/html/
RUN chmod -R a+rX /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -fsS http://127.0.0.1:80/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
