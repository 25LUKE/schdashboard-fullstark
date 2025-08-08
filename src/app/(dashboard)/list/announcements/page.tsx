import FormModal from "@/components/FormModal";
import Pagination from "@/components/Pagination"
import Table from "@/components/Table"
import TableSearch from "@/components/TableSearch"
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/set";
import { currentUserId, role } from "@/lib/utils";
import { Announcement, Class, Prisma } from "@prisma/client";
import Image from "next/image"


// type announcement = {
//   id: number;
//   title: string;
//   class: string;
//   date: number;
// };
// Define the Class type if not imported from elsewhere
// type Class = {
//   id: number;
//   name: string;
//   // add other fields as needed
// };



type AnnouncementList = Announcement & { class: Class };

const columns = [
  {
    header: 'Title Name',
    accessor: 'name',
  },
  {
    header: 'Class',
    accessor: 'class',
  },
  {
    header: 'Date',
    accessor: 'date',
    className:"hidden md:table-cell"
  },
  ...(role === "admin" 
    ? 
      [
        {
          header: 'Actions',
          accessor: 'actions',
        }
      ] : []),
];

const renderRow = (item: AnnouncementList) => (
  <tr
    key={item.id}
    className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-purpleLight"
  >
    <td className="flex items-center gap-4 p-4">{item.title}</td>
    <td className="">{item.class?.name || "-"}</td>
    <td className="hidden md:table-cell">
      {new Intl.DateTimeFormat("en-US").format(item.date)}
    </td>
    <td>
      <div className="flex items-center gap-2">
        {/* <Link href={`/list/teacher/${item.id}`}>
          <button className="w-7 h-7 flex items-center justify-center rounded-full bg-sky">
            <Image src="/edit.png" alt="" width={16} height={16}/>
          </button>
        </Link> */}
        {role === "admin" && (
          <>
          <FormModal table="announcement" type="update" data={item}/>
          <FormModal table="announcement" type="delete" id={item.id}/>
          </>
          // <button className="w-7 h-7 flex items-center justify-center rounded-full bg-purples">
          //   <Image src="/delete.png" alt="" width={16} height={16}/>
          // </button>
        )}
      </div>
    </td>
  </tr>
)
const AnnouncementListPage = async ({
  searchParams,
}: {
  // Check if searchParams is defined and has a 'search' key
  searchParams: { [key: string]: string | undefined}; // This is used to pass query parameters
}) => {
  const { page, ...queryParams } = searchParams;

  const p = page ? parseInt(page) : 1; // Get the current page number from searchParams, default to 1
  
  // URL PARAMS CONDITIONS
  const query: Prisma.AnnouncementWhereInput = {};

  if(queryParams){
    for(const [key, value] of Object.entries(queryParams)){
      if(value !== undefined){ // Skip if value is undefined or empty
      // Handle different query parameters
        switch(key) {
          case "search":
            // If the search parameter is provided, filter by name
            query.title = {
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

    // ROLE CONDITIONS
   const roleConditions = {
    teacher: { lessons: { some: { teacherId: currentUserId! } } },
    student: { students: { some: { id: currentUserId! } } },
    parent: { students: { some: { parentId: currentUserId! } } },
   };
  
   query.OR = [{ classId: null }, {
    class:roleConditions[role as keyof typeof roleConditions] || {}
   }];
  
  const [data, count] = await prisma.$transaction([
    // Fetch teachers data from the database
    prisma.announcement.findMany({
      where: query,
      include: {
        class: true,
      },
      take: ITEM_PER_PAGE, // Limit to 10 teachers for performance
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.announcement.count({
      where: query,
    })
  ]) 

    return (
      <div className='bg-white p-4 rounded-md flex-1 m-4'>
        {/* TOP */}
        <div className="flex items-center justify-between">
          <h1 className="hidden md:block text-lg font-semibold">All Announcements</h1>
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
                <FormModal table="announcement" type="create"/>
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
  
  export default AnnouncementListPage;