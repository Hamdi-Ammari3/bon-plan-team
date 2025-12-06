'use client'
import React,{useState} from 'react'
import { doc, updateDoc, Timestamp } from "firebase/firestore";
import { DB } from "../firebaseConfig";
import dayjs from "dayjs";
import { FaCaretUp } from "react-icons/fa6"
import { FaCaretDown } from "react-icons/fa6"
import { BsArrowLeftShort } from "react-icons/bs"

const Shops = ({shopsList}) => {
    const [selectedShop,setSelectedShop] = useState(null)
    const [shopNameFilter,setShopNameFilter] = useState('')
    const [shopCategoryFilter,setShopCategoryFilter] = useState('')
    const [shopPlanFilter,setShopPlanFilter] = useState('')
    const [postsNumberSortDirection, setPostsNumberSortDirection] = useState(null)

    //Filtered Shops
    const filteredShops = shopsList
        .filter(shop => shopNameFilter ? shop.name.includes(shopNameFilter) : true)
        .filter(shop => shopCategoryFilter ? shop.category === shopCategoryFilter : true)
        .filter(shop => shopPlanFilter ? shop.plan === shopPlanFilter : true)
        .sort((a, b) => {
            if (postsNumberSortDirection === 'asc') return a?.posts?.length - b?.posts?.length
            if (postsNumberSortDirection === 'desc') return b?.posts?.length - a?.posts?.length
            return 0
        })

    // Filter drivers by lowest lines number
    const handleSortByLowestPostsNumber = () => {
        setPostsNumberSortDirection('asc');
    };

    // Filter drivers by highest intercity trips number
    const handleSortByHighestPostsNumber = () => {
        setPostsNumberSortDirection('desc');
    };

    //Format the date
    const formatDate = (timestamp) => {
        if (!timestamp?.toDate) return '';

        const date = timestamp.toDate();

        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0'); // months are 0-indexed
        const year = date.getFullYear();

        return `${day}/${month}/${year}`;
    }

    // Handle back action
    const goBack = () => {
        setSelectedShop(null)
    };

    //Activate shop paid subs
    const activateShopPaidPlan = async (shopId) => {
        try {
            const confirmAction = window.confirm("هل أنت متأكد من تفعيل الاشتراك لهذا المحل؟");

            if (!confirmAction) return;

            // Step 1: Calculate subscription period (1 month from now)
            const startDate = Timestamp.fromDate(dayjs().toDate());
            const endDate = Timestamp.fromDate(dayjs().add(1, "year").toDate());

            // Step 2: Update the shop document
            const shopRef = doc(DB, "shops", shopId);
            await updateDoc(shopRef, {
            plan: "paid",
            subs_period: {
                start: startDate,
                end: endDate,
            },
            });

            alert("تم تفعيل الاشتراك بنجاح ✅");

            // Step 3: Optionally refresh selectedShop data
            if (selectedShop && selectedShop.id === shopId) {
            setSelectedShop((prev) => ({
                ...prev,
                plan: "paid",
                subs_period: { start: startDate, end: endDate },
            }));
            }
        } catch (error) {
            console.error("Error activating subscription:", error);
            alert("حدث خطأ أثناء تفعيل الاشتراك");
        }
    }

    return (
        <div>
            {!selectedShop ? (
                <div>
                    <div className='shops-section-inner-titles'>
                        <div className='shops-section-inner-title' style={{flex:2}}>
                            <input
                                onChange={(e) => setShopNameFilter(e.target.value)}
                                value={shopNameFilter}
                                placeholder='اسم المحل'
                                type='text'
                                className='shops-section-inner-title_search_input'
                            />
                        </div>
            
                        <div className='shops-section-inner-title' style={{flex:1}}>
                            <select
                                onChange={(e) => setShopCategoryFilter(e.target.value)}
                                value={shopCategoryFilter}
                            >
                                <option value=''>صنف المحل</option>
                                <option value='مواد غذائية'>مواد غذائية</option>
                                <option value='مقاهي'>مقاهي</option>
                                <option value='مطاعم'>مطاعم</option>
                                <option value='ملابس'>ملابس</option>
                                <option value='أجهزة إلكترونية'>أجهزة إلكترونية</option>
                            </select>
                        </div>
            
                        <div className='shops-section-inner-title' style={{flex:1}}>
                            <select
                                onChange={(e) => setShopPlanFilter(e.target.value)}
                                value={shopPlanFilter}
                            >
                                <option value=''>نوع الاشتراك</option>
                                <option value='paid'>مدفوع</option>
                                <option value='free'>مجاني</option>
                            </select>
                        </div>
            
                        <div className='shops-section-inner-title' style={{flex:1}}>
                            <div className='shops-section-subs-validity' style={{justifyContent:'center'}}>
                                <h5>صلاحية الاشتراك</h5>
                            </div>
                        </div>
            
                        <div className='students-section-inner-title' style={{flex:1}}>
                            <div className='shops-section-subs-validity'>
                                <button onClick={handleSortByLowestPostsNumber}>
                                    <FaCaretDown
                                        size={18}
                                        className={postsNumberSortDirection === 'asc' ? 'shop-posts-box-icon-active' : 'shop-posts-box-icon'} 
                                    />
                                </button>
                                <h5>عدد العروض</h5>
                                <button onClick={handleSortByHighestPostsNumber}>
                                    <FaCaretUp
                                        size={18}
                                        className={postsNumberSortDirection === 'desc' ? 'shop-posts-box-icon-active' : 'shop-posts-box-icon'} 
                                    />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className='all-items-list'>
                        {filteredShops.map((shop,index) => (
                            <div key={index} onClick={() => setSelectedShop(shop)} className='single-item'>
                                <div style={{flex:1.55}}>
                                    <h5>{shop?.name}</h5>
                                </div>
                                <div style={{flex:1}}>
                                    <h5>{shop?.category}</h5>
                                </div>
                                <div style={{flex:1}}>
                                    <h5>{shop?.plan === 'paid' ? 'مدفوع' : 'مجاني'}</h5>
                                </div>
                                <div style={{flex:1}}>
                                    <h5>{shop?.plan === 'paid' ? formatDate(shop?.subs_period?.end) : '--'}</h5>
                                </div>
                                <div style={{flex:1}}>
                                    <h5>{shop?.posts?.length}</h5>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="item-detailed-data-container">
                    <div className='item-detailed-data-header'>
                        <div className='item-detailed-data-header-title' style={{ flexDirection: 'row-reverse', gap: '5px' }}>
                            <h5>{selectedShop?.name || '--'}</h5>
                        </div>
                        <button className="info-details-back-button" onClick={goBack}>
                            <BsArrowLeftShort size={24} />
                        </button>
                    </div>
                    <div className='item-detailed-data-main'>
                        <div className='item-detailed-data-main-box'>
                            <div className='item-detailed-data-main-line'>
                                <div>
                                    <h5>رقم الهاتف</h5>
                                </div>
                                <div>
                                    <h5>{selectedShop?.phone || '--'}</h5>
                                </div>
                            </div>
                            <div className='item-detailed-data-main-line'>
                                <div>
                                    <h5>العنوان</h5>
                                </div>
                                <div>
                                    <h5>{selectedShop?.address || '--'}</h5>
                                </div>
                            </div>
                            <div className='item-detailed-data-main-line'>
                                <div>
                                    <h5>الموقع على الخريطة</h5>
                                </div>
                                <div>
                                    <h5>{selectedShop?.location?.latitude},{selectedShop?.location?.longitude}</h5>
                                </div>    
                            </div>
                            <div className='item-detailed-data-main-line'>
                                <div>
                                    <h5>الصنف</h5>
                                </div>
                                <div>
                                    <h5>{selectedShop?.category || '--'}</h5>
                                </div>
                            </div>
                            <div className='item-detailed-data-main-line'>
                                <div>
                                    <h5>نوع الاشتراك</h5>
                                </div>
                                <div>
                                    <h5>{selectedShop?.plan === 'paid' ? 'مدفوع' : 'مجانا' || '--'}</h5>
                                    {selectedShop?.plan === 'free' && (
                                        <div 
                                            className='item-detailed-data-main-subs-plan-btn'
                                            onClick={() => activateShopPaidPlan(selectedShop?.id)}
                                        >
                                            <h5>تفعيل الاشتراك</h5>
                                        </div>
                                    )}
                                </div> 
                            </div>
                            <div className='item-detailed-data-main-line'>
                                <div>
                                    <h5>صلاحية الاشتراك</h5>
                                </div>
                                <div>
                                    {selectedShop?.plan === 'paid' ? (
                                        <h5>{formatDate(selectedShop?.subs_period?.end) || '--'}</h5>
                                    ) : (
                                        <h5>--</h5>
                                    )}                                
                                </div>
                            </div>
                            <div className='item-detailed-data-main-line'>
                                <div>
                                    <h5>المعرف الوحيد</h5>
                                </div>
                                <div>
                                    <h5>{selectedShop?.id || '--'}</h5>
                                </div> 
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
        </div>
    )
}

export default Shops