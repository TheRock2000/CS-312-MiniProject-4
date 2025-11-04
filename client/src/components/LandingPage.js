//Landing page component 
import React from 'react';
import { useNavigate } from 'react-router-dom';

function LandingPage() {
    const navigate = useNavigate();

    return (
        <div className="container mt-4">
            <div className="text-center">
                <h1>Welcome to the Home Page</h1>
                <p>Sign in or Register to see the Blog Website</p>
            </div>

            {/*Buttons to start login/register process*/}
            <div className="d-flex justify-content-center gap-3 mb-4">
                <button 
                    type="button" 
                    className="btn btn-primary"
                    onClick={() => navigate('/login')}>
                    Login
                </button>

                <button 
                    type="button" 
                    className="btn btn-primary"
                    onClick={() => navigate('/register')}>
                    Register
                </button>
            </div>
        </div>
    );
}

export default LandingPage;

