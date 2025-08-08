import React from 'react';
import AttendanceChart from './AttendanceChart';
import prisma from '@/lib/prisma';
import Image from 'next/image';

const AttendanceChartContainer = async() => {

  const today = new Date();
  const dayOfWeek = today.getDay();
  console.log("Today is day:", dayOfWeek);
  const daySinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Adjust for Sunday

  const lastMonday = new Date(today);
  lastMonday.setDate(today.getDate() - daySinceMonday);
  // console.log("Last Monday was:", lastMonday);
  // You can fetch or define your data here
  const resdata = await prisma.attendance.findMany({
    where:{
      date: {
        gte: lastMonday,
        // lte: today
      }
    },
    select: {
      date: true,
      present: true
    }
  }); 
  // console.log("Attendance Data:", data);

  const daysOfWeek =["Mon", "Tue", "Wed", "Thu", "Fri"];
  const attendanceMap: {[key:string]: { present: number, absent: number}} = {
    Mon: { present: 0, absent: 0 },
    Tue: { present: 0, absent: 0 },
    Wed: { present: 0, absent: 0 },
    Thu: { present: 0, absent: 0 },
    Fri: { present: 0, absent: 0 },
  }

  resdata.forEach((item) => {
    const itemDate = new Date(item.date);
    if(dayOfWeek >=1 && dayOfWeek <= 5){
      const dayName = daysOfWeek[dayOfWeek -1];

      if(item.present) {
        attendanceMap[dayName].present += 1;
      } else {
        attendanceMap[dayName].absent += 1;
      }
    }
  });
  // console.log("Attendance Map:", attendanceMap);
  const data = daysOfWeek.map((day) => ({
    name: day,
    present: attendanceMap[day].present,
    absent: attendanceMap[day].absent
  }));
  return (
    <div className='bg-white rounded-lg p-4 h-full'>
            <div className="flex justify-between items-center">
                <h1 className='text-lg font-semibold'>Attendance</h1>
                <Image src="/moreDark.png" alt='' width={20} height={20}/>
          </div>
      <AttendanceChart data={data} />
    </div>
  );
};

export default AttendanceChartContainer;


