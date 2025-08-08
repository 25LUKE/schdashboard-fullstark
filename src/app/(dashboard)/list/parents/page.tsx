import FormModal from "@/components/FormModal";
import Pagination from "@/components/Pagination"
import Table from "@/components/Table"
import TableSearch from "@/components/TableSearch"
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/set";
import { role } from "@/lib/utils";
import { Parent, Prisma, Student } from "@prisma/client";
import Image from "next/image"


// type Parent = {
//   id: number;
//   name: string;
//   email?: string;
//   students: string[];
//   phone: string;
//   address: string;
// };

type ParentList = Parent & {students: Student[]}
const columns = [
  {
    header: 'Info',
    accessor: 'info',
  },
  {
    header: 'Student Name',
    accessor: 'Students',
    className:"hidden md:table-cell"
  },
  {
    header: 'Phone',
    accessor: 'phone',
    className:"hidden lg:table-cell"
  },
  {
    header: 'Address',
    accessor: 'address',
    className:"hidden lg:table-cell"
  },
 ...(role === "admin"
     // If the user is an admin, show the actions column
     ? [
           {
             header: "Actions",
             accessor: "action",
           },
         ]
   : []),
];

const renderRow = (item: ParentList) => (
  <tr 
    key={item.id}
    className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-purpleLight"
  >
    <td className="flex items-center gap-4 p-4"
    >
      <div className="flex flex-col">
        <h3 className="font-semibold">{item.name}</h3>
        <p className="text-xs text-gray-500">{item?.email}</p>
      </div>
    </td>
    <td className="hidden md:table-cell">{item.students.map(student=>student.name).join(",")}</td>
    <td className="hidden md:table-cell">{item.phone}</td>
    <td className="hidden md:table-cell">{item.address}</td>
    <td>
      <div className="flex items-center gap-2">
        {/* <Link href={`/list/teacher/${item.id}`}>
          <button className="w-7 h-7 flex items-center justify-center rounded-full bg-sky">
            <Image src="/edit.png" alt="" width={16} height={16}/>
          </button>
        </Link> */}
        {role === "admin" && (
          <>
          <FormModal table="parent" type="update" data={item}/>
          <FormModal table="parent" type="delete" id={item.id}/>
          </>
          // <button className="w-7 h-7 flex items-center justify-center rounded-full bg-purples">
          //   <Image src="/delete.png" alt="" width={16} height={16}/>
          // </button>
        )}
      </div>
    </td>
  </tr>
)
const ParentListPage = async ({
  searchParams,
}: {
  // Check if searchParams is defined and has a 'search' key
  searchParams: { [key: string]: string | undefined}; // This is used to pass query parameters
}) => {
  const { page, ...queryParams } = searchParams;

  const p = page ? parseInt(page) : 1; // Get the current page number from searchParams, default to 1
  
  // URL PARAMS CONDITIONS
  const query: Prisma.ParentWhereInput = {};

  if(queryParams){
    for(const [key, value] of Object.entries(queryParams)){
      if(value !== undefined){ // Skip if value is undefined or empty
      // Handle different query parameters
        switch(key) {
          case "search":
            // If the search parameter is provided, filter by name
            query.name = {
              contains: value, mode: "insensitive"
            }
            break;
            default:
            // Handle other query parameters if needed
            break;
        }
      }
    }
  }
  
  const [data, count] = await prisma.$transaction([
    // Fetch parents data from the database
    prisma.parent.findMany({
      where: query,
      include: {
        students: true,
      },
      take: ITEM_PER_PAGE, // Limit to 10 parents for performance
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.parent.count({
      where: query,
    }),
  ]);

  
    return (
      <div className='bg-white p-4 rounded-md flex-1 m-4'>
        {/* TOP */}
        <div className="flex items-center justify-between">
          <h1 className="hidden md:block text-lg font-semibold">All Parents</h1>
          <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
            <TableSearch />
            <div className="flex items-center gap-4 self-end">
              <button className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow">
                <Image src="/filters.png" alt="" width={14} height={14}/>
              </button>
              <button className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow">
                <Image src="/sort.png" alt="" width={14} height={14}/>
              </button>
              {role === "admin" && (
                // <button className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow">
                // <Image src="/plus.png" alt="" width={14} height={14}/>
                // </button>
                <FormModal table="parent" type="create"/>
              )}
            </div>
          </div>
        </div>
        {/* LIST */}
        <Table columns={columns} renderRow={renderRow} data={data}/>
        {/* PAGINATION */}
          <Pagination page={p} count={count} />
      </div>
    )
  }
  
  export default ParentListPage