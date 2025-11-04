//SignUp component 
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function SignUp() {
    const [userName, setUserName] = useState('');        //state for username input
    const [password, setPassword] = useState('');        //state for password input
    const [realName, setRealName] = useState('');        //state for name input
    const [error, setError] = useState('');              //state for error messages
    const [success, setSuccess] = useState('');          //state for success messages
    const navigate = useNavigate();

    //handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();                              //prevent refresh

        try {
            const response = await fetch('http://localhost:8000/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userName: userName.trim(),
                    password: password.trim(),
                    realName: realName.trim()
                })
            });

            const data = await response.json();                     //parse response as JSON

            if(data.success){
                setSuccess(data.message);                           //set success message
                console.log('Registration successful');             //log success for debugging
                setTimeout(() => {
                    navigate('/login');                             //navigate to login page after delay
                }, 1500);
            }else{
                setError(data.error || 'Registration failed');      //set error message
                console.log(data.error);                            //log error for debugging
            }
        }catch(err) {
            console.error(err);                                     //log any errors to console
            setError('Server error. Please try again.');
        }
    };

    return(
        <div className="container mt-4">
            {/*The entire registration box*/}
            <div className="registration">
                <form onSubmit={handleSubmit}>
                    {/*the input boxes and labels for username and password*/}
                    <div className="form-stack">
                        <label htmlFor="registerUsername">Username:</label>
                        <input 
                            type="text" 
                            name="userName" 
                            placeholder="Unique Username" 
                            id="registerUsername"
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                            required/>
                        <label htmlFor="registerPassword">Password:</label>
                        <input 
                            type="password" 
                            name="password" 
                            placeholder="Password" 
                            id="registerPassword"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required/>
                        <label htmlFor="registerName">Name:</label>
                        <input 
                            type="text" 
                            name="realName" 
                            placeholder="Your name" 
                            id="registerName"
                            value={realName}
                            onChange={(e) => setRealName(e.target.value)}
                            required/>
                    </div>
                    {/*error/success message display*/}
                    {error && <div className="alert alert-danger mt-2">{error}</div>}
                    {success && <div className="alert alert-success mt-2">{success}</div>}
                    {/*the submit button*/}
                    <div className="mt-3">
                        <button type="submit" className="btn btn-primary">Submit</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default SignUp;

