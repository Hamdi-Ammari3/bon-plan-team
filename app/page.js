'use client'
import React,{useState,useEffect} from 'react'
import {useRouter} from 'next/navigation'
import { collection, getDocs } from 'firebase/firestore'
import {DB} from '../firebaseConfig'
import ClipLoader from "react-spinners/ClipLoader"
import './style.css'
import Navbar from '../components/navBar'
import Posts from '../components/posts'
import Shops from '../components/shops'

const page = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [shopsList, setShopsList] = useState([])
  const [postsList, setPostsList] = useState([])
  const [loadingData, setLoadingData] = useState(false)
  const [userName,setUserName] = useState('')
  const [selectedTab,setSelectedTab] = useState('shops')
  const router = useRouter()

  // Check if admin is logged in
  useEffect(() => {
    const adminLoggedIn = localStorage.getItem('wafferAdminLoggedIn')
    const adminUserName = localStorage.getItem('wafferAdminName')

    if (!adminLoggedIn) {
      router.push('/login')
      return
    }

    setIsAuthenticated(true)
    setUserName(adminUserName)
  }, [])

  //Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingData(true)
        const shopsSnapshot = await getDocs(collection(DB, 'shops'))
        const postsSnapshot = await getDocs(collection(DB, 'posts'))

        const shopsData = shopsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        const postsData = postsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))

        setShopsList(shopsData)
        setPostsList(postsData)
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoadingData(false)
      }
    }

    fetchData()
  }, [])

  //Loading spinner
  if (!isAuthenticated || loadingData) {
    return (
      <div style={{ width:'100vw',height:'100vh',display:'flex',alignItems:'center',justifyContent:'center'}}>
        <ClipLoader
          color={'#29c978'}
          loading={!isAuthenticated}
          size={70}
          aria-label="Loading Spinner"
          data-testid="loader"
        />
      </div>   
    )
  }

  //Toggle between shops and posts
  const renderToggle = () => (
    <div className='toggle-between-shops-posts-box'>
        <div
          className={`toggle-between-shops-posts-btn ${selectedTab === 'shops' ? 'active' : ''}`}
          onClick={() => setSelectedTab('shops')}
        >
          <h5>المحلات</h5>
          <h5>( {shopsList?.length} )</h5>
        </div>
        <div
          className={`toggle-between-shops-posts-btn ${selectedTab === 'posts' ? 'active' : ''}`}
          onClick={() => setSelectedTab('posts')}
        >
          <h5>العروض</h5>
          <h5>( {postsList?.length} )</h5>
        </div>
      </div>
  )

  return(
    <div className='dashboard-container'>
      <Navbar userName={userName}/>
      <div className='white_card-section-container'>
        {renderToggle()}
        {selectedTab === 'shops' ? (
          <Shops shopsList={shopsList}/>
        ) : (
          <Posts postsList={postsList}/>
        )}
      </div>
    </div>
  )
}

export default page