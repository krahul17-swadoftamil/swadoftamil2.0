#!/usr/bin/env python
"""
Test Firebase login endpoint
"""
import os
import django
import json

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

import requests
from django.test import Client
from rest_framework.test import APIClient

BASE_URL = "http://127.0.0.1:8000/api"

def test_firebase_endpoint():
    """Test the Firebase JWT endpoint"""
    print("=" * 50)
    print("Testing Firebase Login Endpoint")
    print("=" * 50)
    
    client = APIClient()
    
    # Test with a mock token (will use development mode)
    test_cases = [
        {
            'name': 'Valid mock token',
            'data': {
                'id_token': 'mock_token_test_123',
                'remember_me': False
            }
        },
        {
            'name': 'Mock token with remember_me',
            'data': {
                'id_token': 'mock_token_test_456',
                'remember_me': True
            }
        },
    ]
    
    for test_case in test_cases:
        print(f"\n\n📝 Test: {test_case['name']}")
        print("-" * 50)
        
        try:
            response = client.post(
                '/api/auth/jwt/firebase/',
                test_case['data'],
                format='json'
            )
            
            print(f"Status Code: {response.status_code}")
            print(f"Response: {json.dumps(response.data, indent=2)}")
            
            if response.status_code == 200:
                data = response.data
                if 'access' in data and 'refresh' in data:
                    print("✅ PASS: Tokens present in response")
                else:
                    print("❌ FAIL: Missing tokens in response")
            else:
                print("❌ FAIL: Expected 200 status code")
                
        except Exception as e:
            print(f"❌ ERROR: {e}")
    
    print("\n" + "=" * 50)
    print("Testing Complete")
    print("=" * 50)

if __name__ == '__main__':
    test_firebase_endpoint()
