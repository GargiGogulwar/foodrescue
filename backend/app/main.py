from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError

from .config import settings
from .database import create_indexes
from .routers import admin, auth, claims, foods

app = FastAPI(
    title="FoodRescue API",
    description="Connecting surplus food donors with NGOs and volunteers.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc: RequestValidationError):
    errors = []
    for err in exc.errors():
        loc = ".".join(str(l) for l in err["loc"] if l != "body")
        errors.append({"field": loc, "message": err["msg"]})
    return JSONResponse(status_code=422, content={"detail": "Validation error", "errors": errors})


@app.on_event("startup")
async def on_startup():
    await create_indexes()


@app.get("/api/health")
async def health_check():
    return {"status": "ok", "service": "foodrescue-backend"}


app.include_router(auth.router)
app.include_router(foods.router)
app.include_router(claims.router)
app.include_router(admin.router)
