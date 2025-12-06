'use client'
import React,{useState} from 'react'

const Posts = ({postsList}) => {
    const [postNameFilter,setPostNameFilter] = useState('')
    const [postCategoryFilter,setPostCategoryFilter] = useState('')
    const [postShopFilter,setPostShopFilter] = useState('')

    //Filtered Posts
    const filteredposts = postsList
        .filter(post => postNameFilter ? post.prod_name.includes(postNameFilter) : true)
        .filter(post => postCategoryFilter ? post.category === postCategoryFilter : true)
        .filter(post => postShopFilter ? post.shop_name.includes(postShopFilter) : true)

    //Format Date
    const formatDate = (timestamp) => {
        if (!timestamp?.toDate) return '';

        const date = timestamp.toDate();

        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0'); // months are 0-indexed
        const year = date.getFullYear();

        return `${day}/${month}/${year}`;
    }

    return (
        <div>
            <div className='shops-section-inner-titles'>
                <div className='shops-section-inner-title' style={{flex:2}}>
                    <input
                        onChange={(e) => setPostNameFilter(e.target.value)}
                        value={postNameFilter}
                        placeholder='اسم المنتج'
                        type='text'
                        className='shops-section-inner-title_search_input'
                    />
                </div>

                <div className='shops-section-inner-title' style={{flex:1}}>
                    <select
                        onChange={(e) => setPostCategoryFilter(e.target.value)}
                        value={postCategoryFilter}
                    >
                        <option value=''>صنف المنتج</option>
                        <option value='مواد غذائية'>مواد غذائية</option>
                        <option value='مقاهي'>مقاهي</option>
                        <option value='مطاعم'>مطاعم</option>
                        <option value='ملابس'>ملابس</option>
                        <option value='أجهزة إلكترونية'>أجهزة إلكترونية</option>
                    </select>
                </div>

                <div className='shops-section-inner-title' style={{flex:1}}>
                    <div className='shops-section-subs-validity' style={{justifyContent:'center'}}>
                        <h5>التخفيض</h5>
                    </div>
                   
                </div>

                <div className='shops-section-inner-title' style={{flex:1}}>
                    <input
                        onChange={(e) => setPostShopFilter(e.target.value)}
                        value={postShopFilter}
                        placeholder='المحل'
                        type='text'
                        className='shops-section-inner-title_search_input'
                    />
                </div>

                <div className='shops-section-inner-title' style={{flex:1}}>
                    <div className='shops-section-subs-validity' style={{justifyContent:'center'}}>
                        <h5>تاريخ الانتهاء </h5>
                    </div>                    
                </div>
            </div>

            <div className='all-items-list'>
                {filteredposts.map((post,index) => (
                    <div key={index} className='single-item'>
                        <div style={{flex:1.55}}>
                            <h5>{post?.prod_name}</h5>
                        </div>
                        <div style={{flex:1}}>
                            <h5>{post?.category}</h5>
                        </div>
                        <div style={{flex:1}}>
                            {post?.discount_type === 'price' ? (
                                <div className='post-discount-box'>
                                    <h5 className='post-discount-old-price'>{post?.old_price}</h5>
                                    <h5>/</h5>
                                    <h5 className='post-discount-new-price'>{post?.new_price}</h5>
                                </div>
                            ) : (
                                <div className='post-discount-box'>
                                    <h5 className='post-discount-new-price'>%{post?.percentage}</h5>
                                    <h5 className='post-discount-new-price'>تخفيض</h5>
                                </div>
                            )}
                        </div>
                        <div style={{flex:1}}>
                            <h5>{post?.shop_name}</h5>
                        </div>
                        <div style={{flex:1}}>
                            <h5>{formatDate(post?.end_date)}</h5>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Posts