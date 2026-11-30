import pymysql

conn = pymysql.connect(host='localhost', user='root', password='12345', database='garment_sampling_db')
cursor = conn.cursor()

cursor.execute('SELECT * FROM sampling_records')
rows = cursor.fetchall()
columns = [desc[0] for desc in cursor.description]

print('Total records:', len(rows))
print('Columns:', columns)
print('\nRecords:')
for row in rows:
    print(row)

conn.close()
