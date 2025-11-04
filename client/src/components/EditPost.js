//EditPost component
import React, {useState, useEffect } from 'react';
import {useParams, useNavigate} from 'react-router-dom';

function EditPost() {
    const { id } = useParams();                          //get post id from URL parameters
    const navigate = useNavigate();
    const [title, setTitle] = useState('');              //state for title input
    const [userInput, setUserInput] = useState('');      //state for body input (matching EJS form field name)
    const [error, setError] = useState('');              //state for error messages
    const [loading, setLoading] = useState(true);        //state for loading indicator

    //fetch post data when component mounts
    useEffect(() => {
        const fetchPost = async () => {
            try{
                const response = await fetch(`http://localhost:8000/api/blogs/${id}`);
                const post = await response.json();      //parse response as JSON

                if(post.error){
                    setError(post.error);
                    console.log(post.error);            //log error for debugging
                }else{
                    setTitle(post.title);               //pre-fill title field
                    setUserInput(post.body);            //pre-fill body field
                    console.log(post);                  //log the post for debugging
                }
            }catch(err){
                console.error(err);                     //log any errors to console
                setError('Failed to load post');
            }finally{
                setLoading(false);
            }
        };

        fetchPost();
    }, [id]);

    //handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();                              //prevent refresh

        //get user from localStorage
        const user = JSON.parse(localStorage.getItem('user'));
        
        if(!user){
            setError('You must be logged in to edit a post');
            return;
        }

        try{
            const response = await fetch(`http://localhost:8000/api/blogs/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: title.trim(),
                    userInput: userInput.trim(),
                    user_id: user.user_id
                })
            });

            const data = await response.json();                 //parse response as JSON

            if(data.success){
                console.log('Post updated successfully');       //log success for debugging
                navigate('/home');                              //navigate back to home page
            }else{
                setError(data.error || 'Failed to update post');
                console.log(data.error);                        //log error for debugging
            }
        }catch(err){
            console.error(err);                                 //log any errors to console
            setError('Server error. Please try again.');
        }
    };

    if(loading){
        return <div className="container mt-4">Loading...</div>;
    }

    return(
        <div className="container mt-4 bg-warning-subtle">
            <h1>Edit post</h1>
            {/*form to send update to backend*/}
            <form onSubmit={handleSubmit}>
                <div>
                    <input 
                        type="text" 
                        name="title" 
                        value={title} 
                        required 
                        className="form-control mb-2"
                        onChange={(e) => setTitle(e.target.value)}/>
                    <textarea 
                        name="userInput" 
                        rows="5" 
                        cols="40" 
                        required 
                        className="form-control mb-2"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}/>
                    {error && <div className="alert alert-danger">{error}</div>}
                    <button type="submit" className="btn btn-secondary">Update</button>
                </div>
            </form>
        </div>
    );
}

export default EditPost;

