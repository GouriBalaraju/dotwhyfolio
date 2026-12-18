"""Fetch ESRI World Imagery + AWS Mapzen Terrarium DEM for YSR Kadapa + SE Cheyyeru Corridor.
Bakes equirectangular-cropped satellite texture (assets/kadapa_sat.jpg) and elevation grid (assets/kadapa_dem.js)
so every (lon, lat) GPS stop, highway, river, and ap_districts_28 polygon aligns pixel-for-pixel on real 3D terrain.
"""
import concurrent.futures
import io
import json
import math
import os
import urllib.request

import numpy as np
from PIL import Image, ImageEnhance

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, "assets")
os.makedirs(ASSETS, exist_ok=True)

LON_MIN, LON_MAX = 77.95, 79.35
LAT_MIN, LAT_MAX = 14.12, 15.20
ZOOM = 11  # High-detail satellite imagery for close-up monument flyovers (~36 tiles)


def lon_to_tile_x(lon, z):
    return (lon + 180.0) / 360.0 * (1 << z)


def lat_to_tile_y(lat, z):
    rad = math.radians(lat)
    return (1.0 - math.asinh(math.tan(rad)) / math.pi) / 2.0 * (1 << z)


def fetch_tile(url):
    req = urllib.request.Request(url, headers={"User-Agent": "DotWhyFolio-TerrainFetcher/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return Image.open(io.BytesIO(resp.read())).convert("RGB")


def stitch_bbox(url_tpl, z):
    tx0 = int(math.floor(lon_to_tile_x(LON_MIN, z)))
    tx1 = int(math.floor(lon_to_tile_x(LON_MAX, z)))
    ty0 = int(math.floor(lat_to_tile_y(LAT_MAX, z)))  # north is smaller tile y
    ty1 = int(math.floor(lat_to_tile_y(LAT_MIN, z)))

    nx = tx1 - tx0 + 1
    ny = ty1 - ty0 + 1
    canvas = Image.new("RGB", (nx * 256, ny * 256))
    tasks = []
    for tx in range(tx0, tx1 + 1):
        for ty in range(ty0, ty1 + 1):
            tasks.append((tx, ty, url_tpl.format(z=z, x=tx, y=ty)))

    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        futs = {ex.submit(fetch_tile, u): (tx, ty) for tx, ty, u in tasks}
        for fut in concurrent.futures.as_completed(futs):
            tx, ty = futs[fut]
            im = fut.result()
            canvas.paste(im, ((tx - tx0) * 256, (ty - ty0) * 256))
    return canvas, tx0, ty0


def mercator_resample_to_equirect(canvas, tx0, ty0, z, out_w, out_h, is_nearest=False):
    src = np.asarray(canvas, dtype=np.float32)
    h_src, w_src, _ = src.shape
    lons = np.linspace(LON_MIN, LON_MAX, out_w, dtype=np.float64)
    lats = np.linspace(LAT_MAX, LAT_MIN, out_h, dtype=np.float64)  # top=north

    xs = (lon_to_tile_x(lons, z) - tx0) * 256.0
    rads = np.radians(lats)
    ys = ((1.0 - np.arcsinh(np.tan(rads)) / math.pi) / 2.0 * (1 << z) - ty0) * 256.0

    gx, gy = np.meshgrid(xs, ys)
    x0 = np.clip(np.floor(gx).astype(np.int32), 0, w_src - 2)
    y0 = np.clip(np.floor(gy).astype(np.int32), 0, h_src - 2)
    if is_nearest:
        return src[np.clip(np.round(gy).astype(np.int32), 0, h_src - 1), np.clip(np.round(gx).astype(np.int32), 0, w_src - 1)]

    dx = (gx - x0)[..., None]
    dy = (gy - y0)[..., None]
    c00 = src[y0, x0]
    c10 = src[y0, x0 + 1]
    c01 = src[y0 + 1, x0]
    c11 = src[y0 + 1, x0 + 1]
    out = (c00 * (1 - dx) * (1 - dy) + c10 * dx * (1 - dy) + c01 * (1 - dx) * dy + c11 * dx * dy)
    return np.clip(out, 0, 255).astype(np.uint8)


def main():
    print(f"Fetching ESRI World Imagery (z={ZOOM})...")
    sat_raw, tx0, ty0 = stitch_bbox(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        ZOOM,
    )
    sat_eq = mercator_resample_to_equirect(sat_raw, tx0, ty0, ZOOM, 2560, 2040)
    sat_img = Image.fromarray(sat_eq)
    # Subtle daylight clarity boost so satellite canyons/greenery read crisply in Three.js
    sat_img = ImageEnhance.Contrast(sat_img).enhance(1.10)
    sat_img = ImageEnhance.Color(sat_img).enhance(1.08)
    sat_path = os.path.join(ASSETS, "kadapa_sat.jpg")
    sat_img.save(sat_path, quality=90)
    print("Saved", sat_path, sat_img.size)

    print(f"Fetching AWS Terrarium DEM elevation tiles (z={ZOOM})...")
    dem_raw, dtx0, dty0 = stitch_bbox(
        "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
        ZOOM,
    )
    gw, gh = 224, 180
    dem_f = mercator_resample_to_equirect(dem_raw, dtx0, dty0, ZOOM, gw, gh, is_nearest=True).astype(np.float64)
    elev_m = (dem_f[:, :, 0] * 256.0 + dem_f[:, :, 1] + dem_f[:, :, 2] / 256.0) - 32768.0
    # Light 3x3 box smooth to keep 3D terrain mesh clean (no single-pixel spikes)
    pad_e = np.pad(elev_m, 1, mode="edge")
    elev_smooth = sum(
        pad_e[i : i + gh, j : j + gw] for i in range(3) for j in range(3)
    ) / 9.0

    min_m = float(np.min(elev_smooth))
    max_m = float(np.max(elev_smooth))
    print(f"Kadapa elevation range: {min_m:.1f}m .. {max_m:.1f}m")

    # Save visual greyscale DEM check PNG too
    dem_norm = np.clip((elev_smooth - min_m) / max(1.0, max_m - min_m) * 255.0, 0, 255).astype(np.uint8)
    Image.fromarray(dem_norm, mode="L").save(os.path.join(ASSETS, "kadapa_dem_preview.png"))

    payload = {
        "lonMin": LON_MIN,
        "lonMax": LON_MAX,
        "latMin": LAT_MIN,
        "latMax": LAT_MAX,
        "minM": round(min_m, 1),
        "maxM": round(max_m, 1),
        "gw": gw,
        "gh": gh,
        "h": [round(float(v), 1) for v in elev_smooth.flatten()],
    }
    dem_js_path = os.path.join(ASSETS, "kadapa_dem.js")
    with open(dem_js_path, "w", encoding="utf-8") as fp:
        fp.write("window.KADAPA_TERRAIN = " + json.dumps(payload, separators=(",", ":")) + ";\n")
    print("Saved", dem_js_path, os.path.getsize(dem_js_path), "bytes")


if __name__ == "__main__":
    main()
