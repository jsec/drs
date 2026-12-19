FROM postgres:18-alpine@sha256:8b91ad9fee480dd9c050dd82285299bd6922db2a7cf19afb00fdb936ec561ce5 AS builder
ENV PGDATA=/pgdata

RUN install -d -o postgres -g postgres /pgdata
COPY effone.dump restore.sh /
USER postgres
RUN --mount=type=secret,id=db_password,mode=0444 sh /restore.sh

FROM postgres:18-alpine@sha256:8b91ad9fee480dd9c050dd82285299bd6922db2a7cf19afb00fdb936ec561ce5
ENV PGDATA=/pgdata

COPY --from=builder --chown=postgres:postgres /pgdata /pgdata
