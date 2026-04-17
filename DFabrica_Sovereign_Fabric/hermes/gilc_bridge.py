# OBSERVER: ψ11411
# Python JSON-RPC Bridge

import sys
import os

# Add core directory to path for imports
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'core'))

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Any, Dict
import uvicorn

from FILE_1_CORE import CodexStationCore, enforce_identity
from FILE_2_KERNELS import KernelDispatcher
from FILE_3_STATE import get_ordinal_level, get_research_mode


# Initialize core components
core = CodexStationCore()
dispatcher = KernelDispatcher()

# Create FastAPI application
app = FastAPI(
    title="GILC Bridge",
    description="Python JSON-RPC Bridge for DFabrica Sovereign Fabric",
    version="1.0.0"
)


class ProposeInvariantRequest(BaseModel):
    """Request model for propose_invariant endpoint."""
    statement: str


class ProposeInvariantResponse(BaseModel):
    """Response model for propose_invariant endpoint."""
    inv_id: str
    status: str
    proof_hash: str


@app.post("/propose_invariant", response_model=Dict[str, Any])
async def propose_invariant(request: ProposeInvariantRequest):
    """
    Propose a new invariant to the system.
    
    Input: {"statement": "..."}
    Output: {"inv_id": "...", "status": "VERIFIED", "proof_hash": "..."}
    """
    try:
        # Dispatch to kernel for processing
        result = dispatcher.dispatch(
            mode='propose_invariant',
            payload={"statement": request.statement}
        )
        
        # Ensure identity is enforced in response
        return enforce_identity(result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/get_state", response_model=Dict[str, Any])
async def get_state():
    """
    Get current system state.
    
    Returns ordinal_level and research_mode from FILE_3_STATE.
    """
    try:
        state = {
            "ordinal_level": get_ordinal_level(),
            "research_mode": get_research_mode()
        }
        
        # Ensure identity is enforced in response
        return enforce_identity(state)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return enforce_identity({"status": "healthy", "service": "gilc_bridge"})


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8080)
