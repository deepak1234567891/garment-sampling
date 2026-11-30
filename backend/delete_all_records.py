from sqlalchemy import create_engine, text

engine = create_engine('mysql+pymysql://root:12345@localhost:3306/garment_sampling_db')
conn = engine.connect()

# Delete all sampling records
try:
    result = conn.execute(text("SELECT COUNT(*) FROM sampling_records"))
    count = result.fetchone()[0]
    print(f"Current records in sampling_records: {count}")
    
    if count > 0:
        conn.execute(text("DELETE FROM sampling_records"))
        conn.commit()
        print("All sampling records deleted successfully!")
        
        # Verify
        result = conn.execute(text("SELECT COUNT(*) FROM sampling_records"))
        new_count = result.fetchone()[0]
        print(f"Records after deletion: {new_count}")
    else:
        print("No records to delete.")
except Exception as e:
    print(f"Error: {e}")
    conn.rollback()
finally:
    conn.close()
