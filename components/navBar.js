import React,{useState} from 'react'
import { collection,getDocs,getDoc, updateDoc,addDoc,doc,Timestamp } from "firebase/firestore"
import { DB } from '../firebaseConfig'
import { CiLogout } from "react-icons/ci"
import { IoMdAdd } from "react-icons/io"
import { useRouter } from 'next/navigation'
import { Modal } from "antd"
import ClipLoader from "react-spinners/ClipLoader"

const Navbar = ({userName}) => {
    const router = useRouter()
    const [isLoggingOut,setIsLoggingOUt] = useState(false)
    const [openAddingNewShopModal,setOpenAddingNewShopModal] = useState(false)
    const [shopName,setShopName] = useState('')
    const [shopPhone,setShopPhone] = useState('')
    const [shopCategory,setShopCategory] = useState('')
    const [shopAddress,setShopAddress] = useState('')
    const [shopLocation,setShopLocation] = useState('')
    const [shopUserName,setShopUserName] = useState('')
    const [shopPassword,setShopPassword] = useState('')
    const [addingNewShopLoading,setAddingNewShopLoading] = useState(false)

    //Logout handler
    const logoutHandler = () => {
        setIsLoggingOUt(true)
        try {
            localStorage.removeItem('wafferAdminLoggedIn')
            localStorage.removeItem('wafferAdminName')
            router.push('/login');
        } catch (error) {
            console.log(error)
        } finally {
            setIsLoggingOUt(false)
        }
    }

    const openAddNewShopModalHandler = () => {
        setOpenAddingNewShopModal(true)
    }

    const createNewShopAccount = async () => {
        try {
            if ( !shopName || !shopPhone || !shopCategory || !shopAddress || !shopLocation || !shopUserName || !shopPassword) {
                alert('يرجى ملء جميع الحقول المطلوبة');
                return;
            }

            setAddingNewShopLoading(true);

            // 🔹 Step 3: Parse home location input
            let shopLocationObj = null;
            if (shopLocation) {
                const [lat, lng] = shopLocation.split(",").map(Number);
                if (!isNaN(lat) && !isNaN(lng)) {
                    shopLocationObj = { latitude: lat, longitude: lng };
                }
            }

            // Create shop document
            await addDoc(collection(DB, "shops"), {
                name: shopName,
                phone:`+216${shopPhone}`,
                category: shopCategory,
                address: shopAddress,
                location: shopLocationObj,
                username: shopUserName,
                password:shopPassword,
                createdAt: Timestamp.now(),
                plan: 'free',
                subs_period:null,
                posts: [],
                rating:[]
            });

            // Reset form
            setShopName('');
            setShopPhone('');
            setShopCategory('');
            setShopAddress('');
            setShopLocation('');
            setShopUserName('');
            setShopPassword('');

            setOpenAddingNewShopModal(false);
            alert('تم إنشاء حساب المحل بنجاح ✅');

        } catch (error) {
            console.error("Error creating shop account:", error);
            alert('حدث خطأ أثناء إنشاء الحساب');
        } finally {
            setAddingNewShopLoading(false);
        }
    }

    //Update all posts end_date
    const extendAllOffersFrontend = async() => {
        const newEndDate = Timestamp.fromDate(
            new Date("2025-12-31T23:59:59+01:00")
        );

        const postsSnap = await getDocs(collection(DB, "posts"));

        for (const post of postsSnap.docs) {
            const postData = post.data();

            // Update post
            await updateDoc(doc(DB, "posts", post.id), {
                end_date: newEndDate,
            });

            // Update shop embedded post
            if (!postData.shop_id) continue;

            const shopRef = doc(DB, "shops", postData.shop_id);
            const shopSnap = await getDoc(shopRef);

            if (!shopSnap.exists()) continue;

            const shopData = shopSnap.data();
            if (!shopData.posts || shopData.posts.length === 0) continue;

            shopData.posts[0].end_date = newEndDate;

            await updateDoc(shopRef, {
            posts: shopData.posts,
            });
        }

        alert("All offers updated");
    }

    return (
        <div className='navbar'>
            <div className='add-new-shop-box'>
                <div onClick={openAddNewShopModalHandler}>
                    <p>اضف حساب محل</p>
                    <IoMdAdd style={{color:'#fff',fontSize:20}}/>
                </div>
            </div>
            <Modal
                title={'اضافة حساب محل'}
                open={openAddingNewShopModal}
                onCancel={() => setOpenAddingNewShopModal(false)}
                centered
                footer={null}
            >
                <div className='creating-new-shop-modal'>
                    <div className='creating-new-shop-form'>
                        <div className='creating-new-shop-form-item-name'>
                            <input
                                placeholder='اسم المحل'
                                type='text'
                                value={shopName}
                                onChange={(e) => setShopName(e.target.value)} 
                            />
                        </div>
                        <div 
                            className='creating-new-shop-form-item-name'
                            style={{width:'330px',justifyContent:'space-between'}}
                        >                        
                            <input
                                placeholder='رقم الهاتف'
                                type='text'
                                value={shopPhone}
                                onChange={(e) => setShopPhone(e.target.value)} 
                                style={{width:'280px'}}
                            />
                            <h4>+216</h4>
                        </div>
                        <div className='creating-new-shop-form-item-name'>
                            <select
                                value={shopCategory}
                                onChange={(e) => setShopCategory(e.target.value)} 
                            >
                                <option value=''>صنف المحل</option>
                                <option value='مواد غذائية'>مواد غذائية</option>
                                <option value='مقاهي'>مقاهي</option>
                                <option value='مطاعم'>مطاعم</option>
                                <option value='ملابس'>ملابس</option>
                                <option value='أجهزة إلكترونية'>أجهزة إلكترونية</option>
                            </select>
                        </div>
                        <div className='creating-new-shop-form-item-name'>
                            <input
                                placeholder='عنوان المحل'
                                type='text'
                                value={shopAddress}
                                onChange={(e) => setShopAddress(e.target.value)} 
                            />
                        </div>
                        <div className='creating-new-shop-form-item-name'>
                            <input
                                placeholder='الموقع على الخريطة'
                                type='text'
                                value={shopLocation}
                                onChange={(e) => setShopLocation(e.target.value)} 
                            />
                        </div>
                        <div className='creating-new-shop-form-item-name'>
                            <input
                                placeholder='اسم المستخدم'
                                type='text'
                                value={shopUserName}
                                onChange={(e) => setShopUserName(e.target.value)} 
                            />
                        </div>
                        <div className='creating-new-shop-form-item-name'>
                            <input
                                placeholder='كلمة المرور'
                                type='text'
                                value={shopPassword}
                                onChange={(e) => setShopPassword(e.target.value)} 
                            />
                        </div>
                        <div className='creating-new-shop-form-item-name'>
                            {addingNewShopLoading ? (
                                <div className='item-detailed-data-main-subs-plan-btn' style={{height:'30px',width:'100px'}}>
                                    <ClipLoader
                                        color={'#fff'}
                                        loading={addingNewShopLoading}
                                        size={13}
                                        aria-label="Loading Spinner"
                                        data-testid="loader"
                                    />
                                </div>
                            ) : (
                                <div
                                    className='item-detailed-data-main-subs-plan-btn'
                                    style={{height:'30px',width:'100px'}}
                                    onClick={createNewShopAccount}
                                >
                                    <h5>اضف</h5>                                 
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </Modal>
            <div className='navbar_user_box'>
                <h5>{userName}</h5>
                {isLoggingOut ? (
                    <div style={{ width:'70px',padding:'7px 0',marginRight:'50px', backgroundColor:'#cccc',borderRadius:'10px',display:'flex',alignItems:'center',justifyContent:'center'}}>
                        <ClipLoader
                            color={'#fff'}
                            loading={isLoggingOut}
                            size={10}
                            aria-label="Loading Spinner"
                            data-testid="loader"
                        />
                    </div>
                ) : (
                    <button onClick={logoutHandler}>
                        <p>خروج</p>
                        <CiLogout style={{color:'#000',fontSize:15}}/>
                    </button>
                )}        
            </div>
        </div>
    )
}

export default Navbar