import prisma from "@/lib/prisma";
import BigCalendar from "./BigCalendar";
import { ajustScheduleToCurrentWeek } from "@/lib/utils";

const BigCalendarContainer = async({
     type,
     id,
}:{
     type: "teacherId" | "classId";
     id: string | number;
}) => {
     // Fetch data based on type and id
     // This is a placeholder; replace with your actual data fetching logic
     // You can fetch data here if needed based on type and id
     const dataRes = await prisma.lesson.findMany({
          where: {
          ...(type === "teacherId"
               ? { teacherId: id as string }
               : { classId: id as number }),
          },
     });

     // Map the fetched data to the format expected by BigCalendar
     // Adjust the data structure to match the expected format for BigCalendar
     const data = dataRes.map((lesson) => ({
          title: lesson.name,
          start: lesson.startTime,
          end: lesson.endTime,
     }))

       const schedule = ajustScheduleToCurrentWeek(data);
     // Return the BigCalendar component with the fetched data
     // You can also pass any additional props to BigCalendar if needed
  return <div className=""><BigCalendar data={schedule} /></div>
};

export default BigCalendarContainer;
