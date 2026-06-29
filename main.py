from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any
import pymysql

app = FastAPI(title="Stable Money Comparison Engine", version="1.0.0")

# Enable CORS so your frontend index.html can seamlessly query the API locally
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db_connection():
    """Establishes connection to your local sm_banks MySQL instance."""
    return pymysql.connect(
        host="127.0.0.1",
        port=3306,
        user="root",              # Change to your MySQL user if necessary
        password="Charan@2004", # Change to your MySQL root password
        database="sm_banks",
        cursorclass=pymysql.cursors.DictCursor
    )

def generate_compounded_growth_curve(principal: float, annual_roi: float, months: int) -> List[Dict[str, float]]:
    """Calculates progressive month-by-month maturity values using quarterly compounding."""
    curve_coordinates = []
    for m in range(0, months + 1):
        t_years = m / 12
        # Indian Banking Standard Quarterly Compounding Formula: A = P * (1 + r/4)^(4*t)
        amount = principal * ((1 + (annual_roi / 100) / 4) ** (4 * t_years))
        curve_coordinates.append({
            "x": m, 
            "y": round(amount, 2)
        })
    return curve_coordinates

@app.get("/api/v1/fd/banks")
async def compare_fds(
    banks: List[str] = Query(..., description="List of the 4 user-selected banks"),
    gender: str = Query(..., pattern="^(men|women)$"),
    is_senior: bool = Query(..., description="True if age group is Senior Citizen"),
    principal: float = Query(100000.0, description="Principal investment amount in INR"),
    tenure_months: int = Query(36, description="Total deposit tenure time window")
):
    if len(banks) < 1:
        raise HTTPException(status_code=400, detail="The comparison pipeline expects exactly 4 selected banks.")

    # Prevent SQL injections by mapping parameters directly to safe database columns 
    column_target = f"roi_snr_{gender}" if is_senior else f"roi_{gender}"
    
    connection = get_db_connection()
    response_payload = {}

    try:
        with connection.cursor() as cursor:
            # Safely parameterize input queries using tuple placeholder strings
            placeholders = ', '.join(['%s'] * len(banks))
            
            # UPDATED: Added logo_path to the SQL SELECT query
            sql_query = f"SELECT bank_name, logo_path, {column_target} AS active_roi FROM fd_rates WHERE bank_name IN ({placeholders})"
            
            cursor.execute(sql_query, tuple(banks))
            records = cursor.fetchall()

            # Map results to separate dictionaries containing both ROI and logo metadata
            record_map = {
                row['bank_name']: {
                    "roi": float(row['active_roi']),
                    "logo_path": row['logo_path']
                } 
                for row in records
            }

            for bank in banks:
                if bank not in record_map:
                    raise HTTPException(status_code=404, detail=f"Bank data mismatch error for target: '{bank}'")
                
                bank_info = record_map[bank]
                roi = bank_info["roi"]
                
                # UPDATED: Appended logo_path data to the returned structural envelope
                response_payload[bank] = {
                    "roi": roi,
                    "logo_path": bank_info["logo_path"],
                    "curve": generate_compounded_growth_curve(principal, roi, tenure_months)
                }
                
        return {"status": "success", "data": response_payload}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database Pipeline Exception: {str(e)}")
    finally:
        connection.close()
    
@app.get("/api/v1/fd/banks/list")
async def get_bank_list(
        gender: str = Query(..., pattern="^(men|women)$"),
        is_senior: bool = Query(False),
    ):
        """
         Returns all available banks along with the correct ROI
         for the selected category.
        """

        column_target = (
            f"roi_snr_{gender}"
            if is_senior
            else f"roi_{gender}"
        )

        connection = get_db_connection()

        try:
            with connection.cursor() as cursor:

                sql = f"""
                SELECT
                    bank_name,
                    logo_path,
                    is_integrated,
                    {column_target} AS roi
                FROM fd_rates
                ORDER BY bank_name
                """

                cursor.execute(sql)
                rows = cursor.fetchall()

                for row in rows:
                    row["roi"] = float(row["roi"])

                return {
                    "status": "success",
                    "data": rows
                }

        except Exception as e:
            raise HTTPException(
                status_code=500,
                detail=str(e)
        )

        finally:
            connection.close()