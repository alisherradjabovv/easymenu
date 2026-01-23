import math

def calculate_distance(lat1, lon1, lat2, lon2):
    """
    Haversine formula yordamida ikki nuqta orasidagi masofani (km) hisoblash.
    """
    # Kirish qiymatlari float ekanligiga ishonch hosil qilamiz
    lat1, lon1, lat2, lon2 = float(lat1), float(lon1), float(lat2), float(lon2)
    
    R = 6371  # Yer radiusi (km)
    
    d_lat = math.radians(lat2 - lat1)
    d_lon = math.radians(lon2 - lon1)
    
    a = (math.sin(d_lat / 2) * math.sin(d_lat / 2) +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(d_lon / 2) * math.sin(d_lon / 2))
    
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    distance = R * c
    
    return distance
