#!/usr/bin/env python3
"""
Setup script for AWS Location Service resources.
Creates Route Calculator and Place Index for SendaOps.
"""
import sys

import boto3
from botocore.exceptions import BotoCoreError, ClientError


def setup_location_service():
    """Create AWS Location Service resources."""
    location = boto3.client('location', region_name='us-east-1')
    
    print("🚀 Setting up AWS Location Service for SendaOps...\n")
    
    # 1. Create Route Calculator
    route_calculator_name = 'sendaops-routes'
    print(f"📍 Creating Route Calculator: {route_calculator_name}")
    
    try:
        location.create_route_calculator(
            CalculatorName=route_calculator_name,
            DataSource='Here',  # HERE Technologies - premium quality
            Description='Route calculator for SendaOps delivery tracking',
            PricingPlan='RequestBasedUsage'
        )
        print(f"   ✅ Route Calculator created: {route_calculator_name}\n")
    except ClientError as e:
        if e.response['Error']['Code'] == 'ConflictException':
            print(f"   ⚠️  Route Calculator already exists: {route_calculator_name}\n")
        else:
            print(f"   ❌ Error creating Route Calculator: {e}\n")
            raise
    
    # 2. Create Place Index (for geocoding if needed later)
    place_index_name = 'sendaops-places'
    print(f"📍 Creating Place Index: {place_index_name}")
    
    try:
        location.create_place_index(
            IndexName=place_index_name,
            DataSource='Here',
            Description='Place index for SendaOps address lookup',
            PricingPlan='RequestBasedUsage'
        )
        print(f"   ✅ Place Index created: {place_index_name}\n")
    except ClientError as e:
        if e.response['Error']['Code'] == 'ConflictException':
            print(f"   ⚠️  Place Index already exists: {place_index_name}\n")
        else:
            print(f"   ❌ Error creating Place Index: {e}\n")
            raise
    
    # 3. Verify resources
    print("🔍 Verifying resources...")
    
    try:
        calc_response = location.describe_route_calculator(
            CalculatorName=route_calculator_name
        )
        print("   ✅ Route Calculator verified:")
        print(f"      - Name: {calc_response['CalculatorName']}")
        print(f"      - ARN: {calc_response['CalculatorArn']}")
        print(f"      - Data Source: {calc_response['DataSource']}")
        print(f"      - Status: {calc_response.get('Status', 'Active')}\n")
    except ClientError as e:
        print(f"   ❌ Error verifying Route Calculator: {e}\n")
    
    try:
        place_response = location.describe_place_index(
            IndexName=place_index_name
        )
        print("   ✅ Place Index verified:")
        print(f"      - Name: {place_response['IndexName']}")
        print(f"      - ARN: {place_response['IndexArn']}")
        print(f"      - Data Source: {place_response['DataSource']}")
        print(f"      - Status: {place_response.get('Status', 'Active')}\n")
    except ClientError as e:
        print(f"   ❌ Error verifying Place Index: {e}\n")
    
    print("✅ AWS Location Service setup complete!")
    print("\n📝 Next steps:")
    print("   1. Add route calculation endpoint to FastAPI backend")
    print("   2. Update frontend to consume route data")
    print("   3. Test with real dispatch coordinates\n")
    
    print("💰 Pricing info:")
    print("   - First 50,000 requests/month: FREE for 12 months")
    print("   - After free tier: ~$0.40 per 1,000 requests")
    print("   - Current usage: 0 requests\n")

if __name__ == '__main__':
    try:
        setup_location_service()
    except (ClientError, BotoCoreError) as e:
        print(f"\n❌ Setup failed: {e}")
        sys.exit(1)
