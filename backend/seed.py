from app import create_app
from app.extensions import db, bcrypt
from app.models.user import User

app = create_app()
with app.app_context():
    # Check if test user exists
    test_email = "test@example.com"
    user = User.query.filter_by(email=test_email).first()
    
    if not user:
        password_hash = bcrypt.generate_password_hash("password123").decode("utf-8")
        test_user = User(
            full_name="Test Doctor",
            email=test_email,
            password_hash=password_hash,
            role="doctor"
        )
        db.session.add(test_user)
        db.session.commit()
        print(f"User {test_email} created successfully.")
    else:
        print(f"User {test_email} already exists.")
