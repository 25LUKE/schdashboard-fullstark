import FormContainer from "@/components/FormModal";
import Pagination from "@/components/Pagination"
import Table from "@/components/Table"
import TableSearch from "@/components/TableSearch"
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/set";
import { role } from "@/lib/utils";
import { Class, Prisma, Teacher } from "@prisma/client";
import Image from "next/image"


// type Class = {
//   id: number;
//   name: string;
//   capacity: number;
//   grade: number;
//   supervisor: string;
// };

type classList = Class & {supervisor: Teacher[]};

const columns = [
  {
    header: 'Class Name',
    accessor: 'name',
  },
  {
    header: 'Capacity',
    accessor: 'capacity',
    className:"hidden md:table-cell"

  },
  {
    header: 'Grade',
    accessor: 'grade',
    className:"hidden md:table-cell"
  },
  {
    header: 'Supervisor',
    accessor: 'supervisor',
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

const renderRow = (item: classList) => (
  <tr 
    key={item.id}
    className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-purpleLight"
  >
    <td className="flex items-center gap-4 p-4">{item.name}</td>
    <td className="hidden md:table-cell">{item.capacity}</td>
    <td className="hidden md:table-cell">{item.name[0]}</td>
    <td className="hidden md:table-cell">
      {item.supervisor.length > 0
        ? item.supervisor[0].name + " " + item.supervisor[0].surName
        : ""}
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
          <FormContainer table="class" type="update" data={item}/>
          <FormContainer table="class" type="delete" id={item.id}/>
          </>
          // <button className="w-7 h-7 flex items-center justify-center rounded-full bg-purples">
          //   <Image src="/delete.png" alt="" width={16} height={16}/>
          // </button>
        )}
      </div>
    </td>
  </tr>
)
const ClassListPage = async ({
  searchParams,
}: {
  // Check if searchParams is defined and has a 'search' key
  searchParams: { [key: string]: string | undefined}; // This is used to pass query parameters
}) => {
  const { page, ...queryParams } = searchParams;

  const p = page ? parseInt(page) : 1; // Get the current page number from searchParams, default to 1
  
  // URL PARAMS CONDITIONS
  const query: Prisma.ClassWhereInput = {};

  if(queryParams){
    for(const [key, value] of Object.entries(queryParams)){
      if(value !== undefined){ // Skip if value is undefined or empty
      // Handle different query parameters
        switch(key) {
          case "supervisorId":
            // If the supervisorId parameter is provided, filter by supervisor
            // If the search parameter is provided, filter by name
            query.supervisorId =  value;
            break;
          case "search":
            // If the search parameter is provided, filter by name
            query.name = {
              contains: value, mode: "insensitive"
            }
            break;
            default:
            // If no matching case, you can handle it here or ignore
            break;
            
        }
      }
    }
  }
  
  const [data, count] = await prisma.$transaction([
    // Fetch teachers data from the database
    // Include class information in the query
    prisma.class.findMany({
      where: query,
      include: {
        supervisor: true,
      },
      take: ITEM_PER_PAGE, // Limit to 10 teachers for performance
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.class.count({
      where: query,
    }),
  ]);

    return (
      <div className='bg-white p-4 rounded-md flex-1 m-4'>
        {/* TOP */}
        <div className="flex items-center justify-between">
          <h1 className="hidden md:block text-lg font-semibold">All Classes</h1>
          <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
            <TableSearch />
            <div className="flex items-center gap-4 self-end">
              <button type="button" aria-label="Filter classes" className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow">
                <Image src="/filters.png" alt="" width={14} height={14}/>
              </button>
              <button type="button" aria-label="Sort classes" className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow">
                <Image src="/sort.png" alt="" width={14} height={14}/>
              </button>
              {role === "admin" && (
              //   <button className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow">
              //   <Image src="/plus.png" alt="" width={14} height={14}/>
              // </button>
              <FormContainer table="class" type="create"/>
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
  
  export default ClassListPage