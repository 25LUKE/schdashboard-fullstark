import FormModal from "@/components/FormModal";
import Pagination from "@/components/Pagination"
import Table from "@/components/Table"
import TableSearch from "@/components/TableSearch"
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/set";
import { currentUserId, role } from "@/lib/utils";
import { Assignment, Class, Prisma, Subject, Teacher } from "@prisma/client";
import Image from "next/image"
import Link from "next/link";


type AssignmentList = Assignment & {
  lesson: {
    subject: Subject;
    class: Class;
    teacher: Teacher;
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
    header: 'DueDate',
    accessor: 'dueDate',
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

const renderRow = (item: AssignmentList) => (
  <tr 
    key={item.id}
    className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-purpleLight"
  >
    <td className="flex items-center gap-4 p-4">{item.lesson.subject.name}</td>
    <td className="">{item.lesson.class.name}</td>
    <td className="hidden md:table-cell">{item.lesson.teacher.name + "" + item.lesson.teacher.surName}</td>
    <td className="hidden md:table-cell">    
      {new Intl.DateTimeFormat('en-US').format(item.dueDate)}
    </td>
    <td>
      <div className="flex items-center gap-2">
        {(role === "admin" || role === "teacher") && (
          <>
            <FormModal table="assignment" type="update" data={item} />
            <FormModal table="assignment" type="delete" id={item.id} />
          </>
        )}
      </div>
    </td>
  </tr>
)
const AssignmentListPage =async ({
  searchParams,
}: {
  // Check if searchParams is defined and has a 'search' key
  searchParams: { [key: string]: string | undefined}; // This is used to pass query parameters
}) => {
  const { page, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1; // Get the current page number from searchParams, default to 1

  // URL PARAMS CONDITIONS
  const query: Prisma.AssignmentWhereInput = {};
  // If the searchParams is defined and has a 'search' key, filter by name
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
            query.lesson.subject ={
              name: {
                contains: value, mode: "insensitive"
              }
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
      // Admin-specific logic
      break;
    case "teacher":
      // Teacher-specific logic
      query.lesson.teacherId = currentUserId!;
      break;
      case "student":
      // Student-specific logic
      query.lesson.class = {
        students: {
          some: {
            id: currentUserId!, // Filter by the current student's ID
          },
        },
      };
      break;
      case "parent":
      // Parent-specific logic
      query.lesson.class = {
        students: {
          some: {
            parentId: currentUserId!, // Filter by the current parent's ID
          },
        },
      }
      break;
    default:
      // Default logic
      break;
  }
  
  const [data, count] = await prisma.$transaction([
    // Fetch teachers data from the database
    // Include class information in the query
    prisma.assignment.findMany({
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
    prisma.assignment.count({
      where: query,
    }),
  ]);

    return (
      <div className='bg-white p-4 rounded-md flex-1 m-4'>
        {/* TOP */}
        <div className="flex items-center justify-between">
          <h1 className="hidden md:block text-lg font-semibold">All Assignment</h1>
          <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
            <TableSearch />
            <div className="flex items-center gap-4 self-end">
              <button className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow">
                <Image src="/filters.png" alt="" width={14} height={14}/>
              </button>
              <button className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow">
                <Image src="/sort.png" alt="" width={14} height={14}/>
              </button>
              {role === "admin" && (<button className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow">
                <Image src="/plus.png" alt="" width={14} height={14}/>
              </button>)}
            </div>
          </div>
        </div>
        {/* LIST */}
        <Table columns={columns} renderRow={renderRow} data={data}/>
        {/* PAGINATION */}
          <Pagination page={p} count={count}/>
      </div>
    )
  }
  
  export default AssignmentListPage