#!/bin/sh
set -e

echo "Menunggu database Master siap..."
until pg_isready -h db-master -p 5432 -U myuser; do
  sleep 1
done

# Jika folder data kosong, lakukan base backup dari Master
if [ ! -s /var/lib/postgresql/data/PG_VERSION ]; then
  echo "Memulai sinkronisasi awal pg_basebackup dari Master..."
  export PGPASSWORD='replpassword'
  pg_basebackup -h db-master -D /var/lib/postgresql/data -U replicator -Fp -Xs -P -R
fi

# TAMBAHKAN BARIS INI: Paksa izin direktori agar sesuai standar keamanan PostgreSQL
chmod 700 /var/lib/postgresql/data

echo "Inisialisasi Slave selesai. Menjalankan PostgreSQL..."
exec postgres