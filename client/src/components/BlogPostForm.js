//BlogPostForm component
import React, {useState} from 'react';

function BlogPostForm({ onPostCreated }) {
    const [title, setTitle] = useState('');              //state for title input
    const [userInput, setUserInput] = useState('');      //state for body input (matching EJS form field name)
    const [error, setError] = useState('');              //state for error messages

    //handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();                              //prevent refresh

        //check if user input is not empty
        if (userInput && userInput.trim() !== '' && title && title.trim() !== '') {
            
            //get user from localStorage
            const user = JSON.parse(localStorage.getItem('user'));
            
            if (!user){
                setError('You must be logged in to create a post');
                return;
            }

            try{
                const response = await fetch('http://localhost:8000/api/blogs', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        title: title.trim(),
                        userInput: userInput.trim(),
                        user_id: user.user_id
                    })
                });

                const data = await response.json();             //parse response as JSON

                if(data.success){
                    console.log('Post created successfully');   //log success for debugging
                    setTitle('');                               //clear title field
                    setUserInput('');                           //clear body field
                    setError('');                               //clear error message
                    if (onPostCreated) {
                        onPostCreated();                        //trigger refresh of post list
                    }
                }else{
                    setError(data.error || 'Failed to create post');
                    console.log(data.error);                    //log error for debugging
                }
            }catch(err){
                console.error(err);                             //log any errors to console
                setError('Server error. Please try again.');
            }
        }else{
            setError('Title and body are required');
        }
    };

    return(
        <div className="mb-4">
            {/*Submission form when creating a post*/}
            <form onSubmit={handleSubmit}>
                {/*Get the title of the post, the body and have a send button*/}
                <input 
                    type="text" 
                    name="title" 
                    placeholder="Title of Post" 
                    className="form-control mb-2"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}/>
                <textarea 
                    name="userInput" 
                    rows="5" 
                    cols="40" 
                    placeholder="Blog about something..." 
                    className="form-control mb-2"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}/>
                {error && <div className="alert alert-danger">{error}</div>}
                <button type="submit" className="btn btn-primary">Submit</button>
            </form>
        </div>
    );
}

export default BlogPostForm;

