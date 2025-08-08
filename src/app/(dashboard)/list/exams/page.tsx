import FormModal from "@/components/FormModal";
import Pagination from "@/components/Pagination"
import Table from "@/components/Table"
import TableSearch from "@/components/TableSearch"
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/set";
import { currentUserId, role } from "@/lib/utils";
import { Class, Exam, Prisma, Subject } from "@prisma/client";
import Image from "next/image"


// type exam = {
//   id: number;
//   subject: string;
//   class: string;
//   teacher: string;
//   date: number;
// };

type examList = Exam & {
  lesson: {
    subject: Subject;
    class: Class;
    teacher: {
      name: string;
      surname: string;
    };
  };
};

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
  {
    header: 'Date',
    accessor: 'date',
    className:"hidden md:table-cell"
  },
  ...(role === "admin" || role === "teacher"
  // If the user is an admin or teacher, show the actions column
    ? [
        {
          header: "Actions",
          accessor: "action",
        },
      ]
  : []),
];

const renderRow = (item: examList) => (
  <tr 
    key={item.id}
    className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-purpleLight"
  >
    <td className="flex items-center gap-4 p-4">{item.lesson.subject.name}</td>
    <td className="">{item.lesson.class.name}</td>
    <td className="hidden md:table-cell">{item.lesson.teacher.name + "" + item.lesson.teacher.surname}</td>
    <td className="hidden md:table-cell">{new Intl.DateTimeFormat("en-US").format(item.startTime)}</td>
    <td>
      <div className="flex items-center gap-2">
        {/* <Link href={`/list/teacher/${item.id}`}>
          <button className="w-7 h-7 flex items-center justify-center rounded-full bg-sky">
            <Image src="/edit.png" alt="" width={16} height={16}/>
          </button>
        </Link> */}
        {role === "admin" || role === "teacher" && (
          <>
          <FormModal table="exam" type="update" data={item}/>
          <FormModal table="exam" type="delete" id={item.id}/>
          </>
          // <button className="w-7 h-7 flex items-center justify-center rounded-full bg-purples">
          //   <Image src="/delete.png" alt="" width={16} height={16}/>
          // </button>
        )}
      </div>
    </td>
  </tr>
)
const ExamListPage = async ({
  searchParams,
}: {
  // Check if searchParams is defined and has a 'search' key
  searchParams: { [key: string]: string | undefined}; // This is used to pass query parameters
}) => {
  const { page, ...queryParams } = searchParams;

  const p = page ? parseInt(page) : 1; // Get the current page number from searchParams, default to 1
  
  // URL PARAMS CONDITIONS
  const query: Prisma.ExamWhereInput = {};

  query.lesson = {}; // Initialize lesson to an empty object
  if(queryParams){
    for(const [key, value] of Object.entries(queryParams)){
      if(value !== undefined){ // Skip if value is undefined or empty
      // Handle different query parameters
        switch(key) {
          case "classId":
            // If the classId parameter is provided, filter by class
            // But since we also use "query.lesson=" for the search, we won't be able to use it here
            query.lesson.classId = parseInt(value);
            break;
            // If the search parameter is provided, filter by name
          case "teacherId":
            // If the teacherId parameter is provided, filter by teacher
            query.lesson.teacherId = value;
            break;
          case "search":
            // If the search parameter is provided, filter by name
            query.lesson.subject = {
                name: { contains: value, mode: "insensitive" } // Case insensitive search for subject name
              };
            break;
            default:
            // If no matching case, you can handle it here or ignore
            break;
        }
      }
    }
  }

  // ROLE CONDITIONS
  switch(role) {
    case "admin":
      // Admin can see all exams, no additional conditions needed
      break;
    case "teacher":
      query.lesson.teacherId = currentUserId! ;
      break;
    case "student":
      query.lesson.class = {
        students: { some: { id: currentUserId! } }
      };
      break;
    case "parent":
      query.lesson.class = {
        students: { some: { parentId: currentUserId! } }
      };
      break;
  }

  const [data, count] = await prisma.$transaction([
    // Fetch teachers data from the database
    // Include class information in the query
    prisma.exam.findMany({
      where: query,
      include: {
        lesson: {
          select: {
            subject: {select: { name: true }},
            class: {select: { name: true }}, 
            teacher: {select: { name: true, surName: true}},
          },
        }
      },
      take: ITEM_PER_PAGE, // Limit to 10 teachers for performance
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.exam.count({
      where: query,
    }),
  ]);

    return (
      <div className='bg-white p-4 rounded-md flex-1 m-4'>
        {/* TOP */}
        <div className="flex items-center justify-between">
          <h1 className="hidden md:block text-lg font-semibold">All Exams</h1>
          <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
            <TableSearch />
            <div className="flex items-center gap-4 self-end">
              <button type="button" aria-label="Filter exams" className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow">
                <Image src="/filters.png" alt="" width={14} height={14}/>
              </button>
              <button type="button" aria-label="Filter exams" className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow">
                <Image src="/sort.png" alt="" width={14} height={14}/>
              </button>
              {role === "admin" || role === "teacher" && (
              //   <button className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow">
              //   <Image src="/plus.png" alt="" width={14} height={14}/>
              // </button>
              <FormModal table="exam" type="create"/>
              )}
            </div>
          </div>
        </div>
        {/* LIST */}
        <Table columns={columns} renderRow={renderRow} data={data}/>
        {/* PAGINATION */}
          <Pagination page={p} count={count}  />
      </div>
    )
  }
  
  export default ExamListPage