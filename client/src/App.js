import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import LandingPage from './components/LandingPage';
import SignIn from './components/SignIn';
import SignUp from './components/SignUp';
import PostList from './components/PostList';
import BlogPostForm from './components/BlogPostForm';
import EditPost from './components/EditPost';

//Home component - combines post list and form
function Home() {
    const navigate = useNavigate();
    const [refreshKey, setRefreshKey] = useState(0);
    const currentUser = JSON.parse(localStorage.getItem('user'));

    //handle signout
    const handleSignout = async () => {
        try{
            await fetch('http://localhost:8000/api/logout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            });
            localStorage.removeItem('user');
            navigate('/');
        } catch(err){
            console.error(err);
        }
    };

    //handle post creation - refresh post list
    const handlePostCreated = () => {
        setRefreshKey(prev => prev + 1);
    };

    return(
        <div className="container mt-4">
            {/*signout button*/}
            <div className="position-absolute top-0 end-0 p-3">
                <button 
                    type="button" 
                    className="btn btn-danger"
                    onClick={handleSignout}
                >
                    Sign-out
                </button>
            </div>

            <div className="text-center">
                <h1>This is the Blogpost website.</h1>
                <h2>Tell us something!</h2>
            </div>

            {/*Post creation form*/}
            <BlogPostForm onPostCreated={handlePostCreated} />

            {/*Post list - refresh when refreshKey changes*/}
            <PostList refreshTrigger={refreshKey} />
        </div>
    );
}

function App() {
  return(
    <BrowserRouter>
      <div className="App" style={{backgroundColor: '#ffe5b4', minHeight: '100vh'}}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<SignIn />} />
          <Route path="/register" element={<SignUp />} />
          <Route path="/home" element={<Home />} />
          <Route path="/edit/:id" element={<EditPost />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;