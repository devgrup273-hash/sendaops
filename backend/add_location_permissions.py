#!/usr/bin/env python3
"""
Add AWS Location Service permissions to EC2 role.
Grants geo:CalculateRoute permission for SendaOps backend.
"""
import json
import sys

import boto3
from botocore.exceptions import ClientError

ROLE_NAME = "gestionasv-terraform-plan-role"
POLICY_NAME = "SendaOpsLocationServiceAccess"
ACCOUNT_ID = "306237160744"


def add_location_permissions():
    """Add Location Service permissions to EC2 role."""
    iam = boto3.client("iam", region_name="us-east-1")

    print(f"🔐 Agregando permisos de AWS Location Service al rol: {ROLE_NAME}\n")

    # Define the policy
    policy_document = {
        "Version": "2012-10-17",
        "Statement": [
            {
                "Sid": "SendaOpsLocationServiceAccess",
                "Effect": "Allow",
                "Action": [
                    "geo:CalculateRoute",
                    "geo:DescribeRouteCalculator",
                    "geo:SearchPlaceIndexForPosition",
                    "geo:SearchPlaceIndexForText",
                ],
                "Resource": [
                    f"arn:aws:geo:us-east-1:{ACCOUNT_ID}:route-calculator/sendaops-routes",
                    f"arn:aws:geo:us-east-1:{ACCOUNT_ID}:place-index/sendaops-places",
                ],
            }
        ],
    }

    try:
        # Create inline policy
        iam.put_role_policy(
            RoleName=ROLE_NAME,
            PolicyName=POLICY_NAME,
            PolicyDocument=json.dumps(policy_document),
        )

        print(f"✅ Policy '{POLICY_NAME}' agregada al rol {ROLE_NAME}")
        print()
        print("📋 Permisos otorgados:")
        print("   - geo:CalculateRoute")
        print("   - geo:DescribeRouteCalculator")
        print("   - geo:SearchPlaceIndexForPosition")
        print("   - geo:SearchPlaceIndexForText")
        print()
        print("🎯 Recursos autorizados:")
        print("   - sendaops-routes (Route Calculator)")
        print("   - sendaops-places (Place Index)")
        print()
        print("✅ El backend ahora puede calcular rutas!")
        print()

    except ClientError as e:
        error_code = e.response.get("Error", {}).get("Code")
        if error_code == "NoSuchEntity":
            print(f"❌ Error: El rol '{ROLE_NAME}' no existe.")
            print()
            print("Verifica el nombre del rol con:")
            print("  aws iam list-roles | grep gestionasv")
            sys.exit(1)
        elif error_code == "AccessDenied":
            print("❌ Error: No tienes permisos para modificar roles IAM.")
            print()
            print("Necesitas el permiso: iam:PutRolePolicy")
            print()
            print("Alternativa: Agrega la policy manualmente en AWS Console:")
            print(
                f"  https://console.aws.amazon.com/iam/home?region=us-east-1#/roles/{ROLE_NAME}"
            )
            print()
            print("Policy JSON:")
            print(json.dumps(policy_document, indent=2))
            sys.exit(1)
        else:
            print(f"❌ Error inesperado: {e}")
            sys.exit(1)


if __name__ == "__main__":
    try:
        add_location_permissions()
    except KeyboardInterrupt:
        print("\n\n⚠️  Operación cancelada por el usuario")
        sys.exit(1)
# AWS Location Service permissions added on Mon Dec 14 21:40:18 CST 2026
