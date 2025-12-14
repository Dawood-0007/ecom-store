import Link from 'next/link';

type Category = {
    id?: string
    description: string
    imgUrl: string
    name: string
}

const HomeCategories = (props: any) => {
    const categories: Category[] = props.categoryData;

    return (
        <div className='w-[80vw] my-10 mx-auto h-[20vh] flex justify-between items-center'>
            {categories.map((category: Category) => {
                return (
                    <Link key={category.id} href={`/products?category=${category.name}&brand=All`}>
                    <div className='w-[110px] flex flex-col justify-center items-center gap-1'>
                        <div className='w-[100px] border-black border-2 rounded-full h-[15vh] overflow-hidden flex items-center justify-center'>
                            <img className='w-full h-full object-cover' src={category.imgUrl} alt={category.name}/>
                        </div>
                        <p className='font-bold'>{category.name}</p>
                    </div>
                    </Link>
                )
            })}
        </div>
    )
}

export default HomeCategories
