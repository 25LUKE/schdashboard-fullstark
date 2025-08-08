import FormModal from "@/components/FormModal";
import Pagination from "@/components/Pagination"
import Table from "@/components/Table"
import TableSearch from "@/components/TableSearch"
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/set";
import { currentUserId, role } from "@/lib/utils";
import { Prisma } from "@prisma/client";
import Image from "next/image"

// type result = {
//   id: number;
//   title: string;
//   subject: string;
//   class: string;
//   teacher: string;
//   student: string;
//   type: "exam"|"assignment";
//   date: string;
//   score: number;
// };

type ResultListPage = {
  id: number;
  title: string;
  studentName: string;
  studentSurName: string;
  teacherName: string;
  teacherSurName: string;
  className: string;
  startTime: Date;
  score: number;
}

const columns = [
  {
    header: 'Title',
    accessor: 'title',
  },
  {
    header: 'Student',
    accessor: 'student',
  },
  {
    header: 'Score',
    accessor: 'score',
    className:"hidden md:table-cell"
  },
  {
    header: 'Teacher',
    accessor: 'teacher',
    className:"hidden md:table-cell"
  },
  {
    header: 'Class',
    accessor: 'class',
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

const renderRow = (item: ResultListPage) => (
  <tr 
    key={item.id}
    className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-purpleLight"
  >
    <td className="flex items-center gap-4 p-4">{item.title}</td>
    <td className="">{item.studentName + "" + item.studentSurName}</td>
    <td className="hidden md:table-cell">{item.score}</td>
    <td className="hidden md:table-cell">{item.teacherName + "" + item.teacherSurName}</td>
    <td className="hidden md:table-cell">{item.className}</td>
    <td className="hidden md:table-cell">
        {new Intl.DateTimeFormat('en-US').format(new Date(item.startTime))}</td>
    <td>
      <div className="flex items-center gap-2">
        {/* <Link href={`/list/teacher/${item.id}`}>
          <button className="w-7 h-7 flex items-center justify-center rounded-full bg-sky">
            <Image src="/edit.png" alt="" width={16} height={16}/>
          </button>
        </Link> */}
        {role === "admin" || role === "teacher" && (
          // <button className="w-7 h-7 flex items-center justify-center rounded-full bg-purples">
          //   <Image src="/delete.png" alt="" width={16} height={16}/>
          // </button>
          <>
          <FormModal table="result" type="update" data={item}/>
          <FormModal table="result" type="delete" id={item.id}/>
          </>
        )}
      </div>
    </td>
  </tr>
)
const ResultListPage = async ({
  searchParams,
}: {
  // Check if searchParams is defined and has a 'search' key
  searchParams: { [key: string]: string | undefined}; // This is used to pass query parameters
}) => {
  const { page, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1; // Get the current page number from searchParams, default to 1
  
  // URL PARAMS CONDITIONS
  const query: Prisma.ResultWhereInput = {};
  // If the searchParams is defined and has a 'search' key, filter by name
  if(queryParams){
    for(const [key, value] of Object.entries(queryParams)){
      if(value !== undefined){ // Skip if value is undefined or empty
      // Handle different query parameters
        switch(key) {
          case "studentId":
            // Filter by classId in both exam and assignment relations
            query.studentId = value;
            break;
          case "search":
            // Filter by subject name in both exam and assignment relations
            query.OR = [
              { exam: { title: { contains: value, mode: "insensitive" } } },
              { student: { name: { contains: value, mode: "insensitive" } } },
            ];
            break;
            default:
            // If no matching case, you can handle it here or ignore
            break;
        }
      }
    }
  }

  // ROLE CONDITION
  switch(role) {
    case "admin":
      // Admin can see all results
      break;
    case "teacher":
      query.OR = [
        {exam: { lesson: { teacherId: currentUserId! } }},
        {assignment: { lesson: { teacherId: currentUserId! } }},
      ]
    break;
    case "student":
      // Student can see only their own results
      query.studentId = currentUserId!;
      break;
    case "parent":
      // Parent can see results of their children
      query.student = {
        parentId: currentUserId!,
      };
      break;
    default:
      // If the role is not recognized, you can handle it here or ignore
      break;
  }
  
  const [dataRes, count] = await prisma.$transaction([
    // Fetch teachers data from the database
    // Include class information in the query
    prisma.result.findMany({
      where: query,
      include: {
        student: {
          select: { name: true, surName: true }
        },
        exam: {
          include: {
            lesson: {
              select: {
                subject: { select: { name: true } },
                class: { select: { name: true } },
                teacher: { select: { name: true, surName: true } }
              }
            }
          }
        },
        assignment: {
          include: {
            lesson: {
              select: {
                subject: { select: { name: true } },
                class: { select: { name: true } },
                teacher: { select: { name: true, surName: true } }
              }
            }
          }
        }
      },
      take: ITEM_PER_PAGE, // Limit to 10 teachers for performance
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.result.count({
      where: query,
    }),
  ]);

  const data = dataRes.map((item) => {
    const assessment = item.exam || item.assignment;
    if (!assessment) return null; // Skip if no assessment found
    const isExam = "startTime" in assessment; // Check if it's an exam or assignment
    return {
      id: item.id,
      title: assessment.title,
      studentName: item.student.name,
      studentSurName: item.student.surName,
      teacherName: assessment.lesson.teacher.name,
      teacherSurName: assessment.lesson.teacher.surName,
      classname: assessment.lesson.class.name,
      startTime: isExam ? assessment.startTime : assessment.startDate,
      score: item.score,
    };
  });

    return (
      <div className='bg-white p-4 rounded-md flex-1 m-4'>
        {/* TOP */}
        <div className="flex items-center justify-between">
          <h1 className="hidden md:block text-lg font-semibold">All Results</h1>
          <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
            <TableSearch />
            <div className="flex items-center gap-4 self-end">
              <button type="button" aria-label="Sort results" className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow">
                <Image src="/filters.png" alt="" width={14} height={14}/>
              </button>
              <button type="button" aria-label="Sort results" className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow">
                <Image src="/sort.png" alt="" width={14} height={14}/>
              </button>
              {
              role === "admin" && (
              <FormModal table="result" type="create"/>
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
  export default ResultListPage;