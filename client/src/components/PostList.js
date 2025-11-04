//import reach w/ hooks
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

//function PostList component
function PostList({refreshTrigger}){

    //set inital component state
    const [posts, setPosts] = useState([]);
    const navigate = useNavigate();

    //function to fetch posts from API
    const fetchPosts = () => {

        //fetches blogs from api endpoint
        fetch('http://localhost:8000/api/blogs')
            // converts server response JS object/array
            .then(res => res.json()) 
            // update the post state with collected data
            .then(data => setPosts(data)) 
            // error handling
            .catch(err => console.error('Error fetching posts:', err));
    };

    //useEffect hook, get the initial posts,run once
    useEffect(() => {
        fetchPosts();
    }, []); 

    //refresh posts when refreshTrigger changes
    useEffect(() => {
        if (refreshTrigger !== undefined) {
            fetchPosts();
        }
    }, [refreshTrigger]);

    //handle delete button click
    const handleDelete = async (postId) => {
        //get user from localStorage
        const user = JSON.parse(localStorage.getItem('user'));
        
        if(!user){
            alert('You must be logged in to delete a post');
            return;
        }

        if(window.confirm('Are you sure you want to delete this post?')) {
            try{
                const response = await fetch(`http://localhost:8000/api/blogs/${postId}`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        user_id: user.user_id
                    })
                });

                const data = await response.json();                 //parse response as JSON

                if(data.success) {
                    console.log('Post deleted successfully');       //log success for debugging
                    fetchPosts();                                   //refresh post list
                }else{
                    alert(data.error || 'Failed to delete post');
                    console.log(data.error);                        //log error for debugging
                }
            }catch(err) {
                console.error(err);                                 //log any errors to console
                alert('Server error. Please try again.');
            }
        }
    };

    //get current user
    const currentUser = JSON.parse(localStorage.getItem('user'));
    
    // return the postlist component structure
    return (
        <div className="container mt-4">
            <h2>Blog Posts:</h2>

            {/* Check if posts array is empty */}
            {posts.length === 0 ? (
                <p>No posts yet.</p>
            ) : (
    
                // loop through posts array and render each post
                posts.map((post, index) => (
                    <div key={post.blog_id || index} className="container mt-4 p-3 border rounded">
                        <div className="row justify-content-center">
                            <div className="col-md-8">
                                <strong>{post.title}</strong><br/>
                                <em>by {post.creator_user_id} on {post.date_created ? new Date(post.date_created).toLocaleString() : ''}</em>
                                <p>{post.body}</p>
                                {/*Show Edit/Delete buttons only if user is the creator*/}
                                {currentUser && currentUser.user_id === post.creator_user_id && (
                                    <>
                                        <form action={`/edit/${post.blog_id}`} method="get" style={{display: 'inline'}}>
                                            <button 
                                                type="button" 
                                                className="btn btn-secondary"
                                                onClick={() => navigate(`/edit/${post.blog_id}`)}>
                                                Edit
                                            </button>
                                        </form>
                                        <form action={`/delete/${post.blog_id}`} method="get" style={{display: 'inline'}}>
                                            <button 
                                                type="button" 
                                                className="btn btn-secondary"
                                                onClick={() => handleDelete(post.blog_id)}>
                                                Delete post
                                            </button>
                                        </form>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}

// export PostList to be imported to app.js
export default PostList;