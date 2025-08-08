import FormModal from "@/components/FormModal";
import Pagination from "@/components/Pagination"
import Table from "@/components/Table"
import TableSearch from "@/components/TableSearch"
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/set";
import { role } from "@/lib/utils";
import { Class, Lesson, Prisma, Subject, Teacher } from "@prisma/client";
import Image from "next/image"


// type lesson = {
//   id: number;
//   subject: string;
//   class: string;
//   teacher: string;
// };

type lessonList = Lesson & {subject: Subject} & {class: Class} & {teacher: Teacher};

const columns = [
  {
    header: 'Subject Name',
    accessor: 'name',
  },
  {
    header: 'Class',
    accessor: 'class',
  },
  {
    header: 'Teacher',
    accessor: 'teacher',
    className:"hidden md:table-cell"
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

const renderRow = (item: lessonList) => (
  <tr 
    key={item.id}
    className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-purpleLight"
  >
    <td className="flex items-center gap-4 p-4">{item.subject.name}</td>
    <td className="">{item.class.name}</td>
    <td className="hidden md:table-cell">{item.teacher.name + "" + item.teacher.surName}</td>
    <td>
      <div className="flex items-center gap-2">
        {/* <Link href={`/list/teacher/${item.id}`}>
          <button className="w-7 h-7 flex items-center justify-center rounded-full bg-sky">
            <Image src="/edit.png" alt="" width={16} height={16}/>
          </button>
        </Link> */}
        {role === "admin" && (
          <>
          <FormModal table="lesson" type="update" data={item}/>
          <FormModal table="lesson" type="delete" id={item.id}/>
          </>
          // <button className="w-7 h-7 flex items-center justify-center rounded-full bg-purples">
          //   <Image src="/delete.png" alt="" width={16} height={16}/>
          // </button>
        )}
      </div>
    </td>
  </tr>
)
const LessonListPage = async ({
  searchParams,
}: {
  // Check if searchParams is defined and has a 'search' key
  searchParams: { [key: string]: string | undefined}; // This is used to pass query parameters
}) => {
  const { page, ...queryParams } = searchParams;

  const p = page ? parseInt(page) : 1; // Get the current page number from searchParams, default to 1
  
  // URL PARAMS CONDITIONS
  const query: Prisma.LessonWhereInput = {};

  if(queryParams){
    for(const [key, value] of Object.entries(queryParams)){
      if(value !== undefined){ // Skip if value is undefined or empty
      // Handle different query parameters
        switch(key) {
          case "classId":
            // If the classId parameter is provided, filter by class
          query.classId = parseInt(value);
          break
          case "teacherId":
            // If the supervisorId parameter is provided, filter by supervisor
            query.teacherId =  value;
            break;
          case "search":
            // If the search parameter is provided, filter by name
            query.OR = [
              {subject: {name: {contains: value, mode: "insensitive"}}}, // Filter by subject name
              {teacher: {name: {contains: value, mode: "insensitive"}}}, // Filter by teacter name
              {class: {name: {contains: value, mode: "insensitive"}}}, // Filter by class name
            ]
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
    prisma.lesson.findMany({
      where: query,
      include: {
        subject: {select: {name: true}}, // Include subject information
        class: {select: {name: true}}, // Include subject information
        teacher: {select: {name: true, surName: true}}, // Include subject information // Include teacher information
      },
      take: ITEM_PER_PAGE, // Limit to 10 teachers for performance
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.lesson.count({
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
                <FormModal table="lesson" type="create"/>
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
  
  export default LessonListPage