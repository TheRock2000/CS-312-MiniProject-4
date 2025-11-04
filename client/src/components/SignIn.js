//SignIn component
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function SignIn() {
    const [userName, setUserName] = useState('');        //state for username input
    const [password, setPassword] = useState('');        //state for password input
    const [error, setError] = useState('');              //state for error messages
    const navigate = useNavigate();

    //handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();                              //prevent refresh

        try{
            const response = await fetch('http://localhost:8000/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userName: userName.trim(),
                    password: password.trim()
                })
            });

            const data = await response.json();           //parse response as JSON

            if(data.success) {
                //store user info in localStorage
                localStorage.setItem('user', JSON.stringify(data.user));
                console.log('Login Successful');         //log success for debugging
                navigate('/home');                       //navigate to home page
            } else {
                setError(data.error || 'Login failed');  //set error message
                console.log(data.error);                 //log error for debugging
            }
        }catch(err){
            console.error(err);                          //log any errors to console
            setError('Server error. Please try again.');
        }
    };

    return(
        <div className="container mt-4">
            {/*The entire sign in box*/}
            <div className="loginCred">
                <form onSubmit={handleSubmit}>
                    {/*the input boxes for password and username*/}
                    <div className="form-stack">
                        <input 
                            type="text" 
                            name="userName" 
                            placeholder="Unique Username"
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                            required/>
                        <input 
                            type="password" 
                            name="password" 
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required/>
                    </div>
                    {/*error message display*/}
                    {error && <div className="alert alert-danger mt-2">{error}</div>}
                    {/*the submit button*/}
                    <div className="mt-3">
                        <button type="submit" className="btn btn-primary">Log-in</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default SignIn;

