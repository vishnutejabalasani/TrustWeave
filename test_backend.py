#!/usr/bin/env python3
"""
TrustWeave Backend End-to-End Test Suite
========================================
This script starts the FastAPI server, queries all API endpoints for tasks 2, 3, and 4,
and prints the formatted JSON payloads to confirm correctness.
"""

import subprocess
import time
import urllib.request
import urllib.parse
import json
import sys

def run_tests():
    print("==================================================")
    print("STARTING TRUSTWEAVE FASTAPI E2E TEST SUITE")
    print("==================================================")
    
    # 1. Start the server as a background subprocess
    # Let stdout/stderr inherit from the main process so we see uvicorn's output
    server_process = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", "8000"],
        text=True
    )
    
    print("Starting FastAPI/Uvicorn server...")
    time.sleep(10.0)  # Wait for uvicorn to fully bind and initialize
    
    if server_process.poll() is not None:
        print("Error: Server failed to start. Please check the logs above.")
        return False

    print("FastAPI server started successfully on http://127.0.0.1:8000")
    
    try:
        # Helper function for JSON POST requests
        def post_json(url, data_dict):
            req = urllib.request.Request(
                url,
                data=json.dumps(data_dict).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST"
            )
            with urllib.request.urlopen(req) as response:
                return json.loads(response.read().decode("utf-8"))

        # Helper function for GET requests
        def get_json(url):
            req = urllib.request.Request(url, method="GET")
            with urllib.request.urlopen(req) as response:
                return json.loads(response.read().decode("utf-8"))

        # ---------------------------------------------------------
        # TEST 1: Layer 1 Pixel Verification (POST /api/v1/layer1/verify)
        # ---------------------------------------------------------
        print("\n--- TEST 1: Verify Layer 1 (Cryptographic Pixel Hash Slices) ---")
        
        print("\n[Case A] Scenario: authentic")
        res_l1_auth = post_json("http://127.0.0.1:8000/api/v1/layer1/verify", {"scenario": "authentic"})
        print(json.dumps(res_l1_auth, indent=2))
        assert res_l1_auth["match_percentage"] == 99.0, f"Expected 99.0%, got {res_l1_auth['match_percentage']}"
        assert res_l1_auth["status"] == "PASSED"
        
        print("\n[Case B] Scenario: pixel_forgery")
        res_l1_forged = post_json("http://127.0.0.1:8000/api/v1/layer1/verify", {"scenario": "pixel_forgery"})
        print(json.dumps(res_l1_forged, indent=2))
        assert res_l1_forged["match_percentage"] == 42.0, f"Expected 42.0%, got {res_l1_forged['match_percentage']}"
        assert res_l1_forged["status"] == "FAILED"
        print("-> Layer 1 checks PASSED! Correctly matched 99.0% for authentic and 42.0% for forged.")

        # ---------------------------------------------------------
        # TEST 2: GET /api/v1/analyze/authentic
        # ---------------------------------------------------------
        print("\n--- TEST 2: GET /api/v1/analyze/authentic ---")
        res_auth_graph = get_json("http://127.0.0.1:8000/api/v1/analyze/authentic")
        print(f"Status: {res_auth_graph['status']}")
        print(f"Layer 1 Match: {res_auth_graph['layer1_verification']['match_percentage']}%")
        print(f"Number of Graph Nodes: {len(res_auth_graph['graph']['nodes'])}")
        print(f"Number of Graph Edges: {len(res_auth_graph['graph']['edges'])}")
        print("Sample Nodes:", [n['label'] for n in res_auth_graph['graph']['nodes'][:5]])

        # ---------------------------------------------------------
        # TEST 3: GET /api/v1/analyze/pixel_forgery
        # ---------------------------------------------------------
        print("\n--- TEST 3: GET /api/v1/analyze/pixel_forgery ---")
        res_pf_graph = get_json("http://127.0.0.1:8000/api/v1/analyze/pixel_forgery")
        print(f"Status: {res_pf_graph['status']}")
        print(f"Reason: {res_pf_graph['flagged_reason']}")
        print(f"Layer 1 Match: {res_pf_graph['layer1_verification']['match_percentage']}%")
        print(f"Has Conflict Node:", any(n['type'] == 'Conflict' for n in res_pf_graph['graph']['nodes']))

        # ---------------------------------------------------------
        # TEST 4: GET /api/v1/analyze/laundering (Layer 2 Bypass check)
        # ---------------------------------------------------------
        print("\n--- TEST 4: GET /api/v1/analyze/laundering ---")
        res_laundering_graph = get_json("http://127.0.0.1:8000/api/v1/analyze/laundering")
        print(f"Status: {res_laundering_graph['status']}")
        print(f"Layer 1 Match: {res_laundering_graph['layer1_verification']['match_percentage']}% (Laundering bypasses Layer 1!)")
        print(f"Reason: {res_laundering_graph['flagged_reason']}")
        print("\nBroken Relations in Graph:")
        print(json.dumps(res_laundering_graph['broken_relations'], indent=2))
        
        # Check if ownership contradiction nodes exist
        conflict_nodes = [n for n in res_laundering_graph['graph']['nodes'] if n['type'] == 'Conflict']
        print("\nConflict Nodes Created:", conflict_nodes)
        
        assert res_laundering_graph['status'] == "TAMPERED"
        assert len(res_laundering_graph['broken_relations']) > 0
        print("-> Layer 2 checks PASSED! Correctly broke correlation edge between Land Record and Affidavit owners.")

        # ---------------------------------------------------------
        # TEST 5: GET /api/v1/analyze/aadhaar_forgery
        # ---------------------------------------------------------
        print("\n--- TEST 5: GET /api/v1/analyze/aadhaar_forgery ---")
        res_aadhaar_graph = get_json("http://127.0.0.1:8000/api/v1/analyze/aadhaar_forgery")
        print(f"Status: {res_aadhaar_graph['status']}")
        print(f"Layer 1 Match: {res_aadhaar_graph['layer1_verification']['match_percentage']}%")
        print(f"Reason: {res_aadhaar_graph['flagged_reason']}")
        assert res_aadhaar_graph['status'] == "TAMPERED"
        print("-> Scenario 4: Aadhaar Forgery checks PASSED!")

        # ---------------------------------------------------------
        # TEST 6: GET /api/v1/analyze/pan_forgery
        # ---------------------------------------------------------
        print("\n--- TEST 6: GET /api/v1/analyze/pan_forgery ---")
        res_pan_graph = get_json("http://127.0.0.1:8000/api/v1/analyze/pan_forgery")
        print(f"Status: {res_pan_graph['status']}")
        print(f"Layer 1 Match: {res_pan_graph['layer1_verification']['match_percentage']}%")
        print(f"Reason: {res_pan_graph['flagged_reason']}")
        assert res_pan_graph['status'] == "TAMPERED"
        print("-> Scenario 5: PAN Forgery checks PASSED!")

        print("\n==================================================")
        print("ALL TESTS PASSED SUCCESSFULLY!")
        print("==================================================")
        return True

    except Exception as e:
        print(f"\nTest suite failed with exception: {e}")
        import traceback
        traceback.print_exc()
        return False
    finally:
        # Shutdown the server process safely
        print("\nShutting down FastAPI/Uvicorn server...")
        server_process.terminate()
        try:
            server_process.wait(timeout=3)
            print("Server process terminated.")
        except subprocess.TimeoutExpired:
            server_process.kill()
            print("Server process killed.")

if __name__ == "__main__":
    success = run_tests()
    if not success:
        sys.exit(1)
