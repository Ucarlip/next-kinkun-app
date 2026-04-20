"use client";
 
import Image from "next/image";
import logoimg from "@/assets/burger.png";
import Link from "next/link";
import FooterSAU from "@/components/FooterSAU";
import { useEffect, useState } from "react";
import { supabase } from "@/services/supabaseClient";
import Swal from "sweetalert2";
 
// สร้าง interface ที่ล้อกับ colummn ของตารางที่จะทำงานด้วย
interface Kinkun {
  id: string;
  created_at: string;
  food_name: string;
  food_where: string;
  food_image_url: string;
  food_pay: number;
  updated_at?: string;
}
 
export default function Page() {
  //สร้าง state แบบ Task เพื่อเก็บข้อมูลที่ดึงมาจาก supabase
  const [kinkuns, setKinkuns] = useState<Kinkun[]>([]);
 
  //ดึงข้อมูลตอนที่ Component นี้ Render
  useEffect(() => {
    //ฟังก์ชันดึงข้อมูล
    const fetchTasks = async () => {
      //ดึงข้อมูล
      const { data, error } = await supabase
        .from("kinkun_tb")
        .select("*")
        .order("created_at", { ascending: false });
 
      //ตรวจสอบ Error
      if (error) {
        Swal.fire({
          icon: "warning",
          title: "เกิดข้อผิดพลาด",
          text: "กรุณาลองใหม่อีกครั้ง",
        });
        return;
      }
 
      //ไม่มี Error เอาข้อมูลที่ดึงกำหนดให้กับ state ที่สร้างไว้
      if (data) {
        setKinkuns(data as Kinkun[]);
      }
    };
 
    //เรียกใช้ฟัง์ชันดึงข้อมูล
    fetchTasks();
  }, []);
 
  //ฟังก์ชันลบ
  const handleDeleteClick = async (id: string, image_url: string) => {
    //ยืนยันการลบ
    Swal.fire({
      title: "ยืนยันการลบ",
      text: "คุณต้องการลบข้อมูลนี้หรือไม่",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "ใช่ ลบ",
      cancelButtonText: "ไม่",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        //ลบข้อมูลใน database
        const { error: error1 } = await supabase
          .from("kinkun_tb")
          .delete()
          .eq("id", id);
       
        if(error1){
            Swal.fire({
                title:'เกิดข้อผิดพลาด', text:'ไม่สามารถลบข้อมูลในฐานข้อมูลได้ กรุณาลองใหม่อีกครั้ง', icon:'error', confirmButtonText:'ตกลง',            
            })
            return;
        }
 
        //ลบรูปจาก storage
        const { error: error2 } = await supabase
          .storage
          .from("kinkun_bk")
          .remove([image_url.substring(image_url.lastIndexOf("/") + 1)]);
 
        if(error2){
                Swal.fire({
                    title:'เกิดข้อผิดพลาด', text:'ไม่สามารถลบรูปใน storage ได้ กรุณาลองใหม่อีกครั้ง', icon:'error', confirmButtonText:'ตกลง',            
                })
                return;
        }
 
        //อัปเดจข้อมูลในตาราง
        setKinkuns(kinkuns.filter((kinkun) => kinkun.id !== id));
      }
    })
  }
 
  return (
    <>
      <div
        className="w-3/5 mt-20 p-10 shadow-xl mx-auto
                      border border-gray-400 rounded-xl
                      flex flex-col justify-center items-center"
      >
        
 
        {/* แสดงชื่อแอปฯ + การทำงาน */}
        <h1 className="mt-5 text-2xl font-bold text-blue-700">
          Kinkun APP(Supabase)
        </h1>
        <h1 className="mt-3 text-lg text-blue-700">ข้อมูลการกิน</h1>

        {/* แสดงรูปจาก assets ในโปรเจ็กต์ */}
        <Image src={logoimg} alt="logo" width={100} height={100} />
 
        {/* แสดงปุ่มเพิ่มงาน  */}
        <div className="w-full mt-5 flex justify-end">
          <Link
            href="/addkinkun"
            className="bg-blue-600 py-2 px-5 rounded
                             hover:bg-blue-800 text-white"
          >
            เพิ่มการกิน
          </Link>
        </div>
 
        {/* แสดงตารางที่นำข้อมูลทั้งหมดจาก task_tb มาแสดง */}
        <table className="w-full border border-gray-500 mt-5">
          <thead>
            <tr className="bg-gray-200">
              <th className="border border-gray-500 p-2">รูป</th>
              <th className="border border-gray-500 p-2">กินอะไร</th>
              <th className="border border-gray-500 p-2">กินที่ไหน</th>
              <th className="border border-gray-500 p-2">กินไปเท่าไหร</th>
              <th className="border border-gray-500 p-2">วันไหน</th>
              <th className="border border-gray-500 p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {kinkuns.map((item) => (
              <tr key={item.id}>
                <td className="border border-gray-500 p-2">
                    <Image src={item.food_image_url} alt="logo" width={50} height={50} className="mx-auto"/>
                </td>
                <td className="border border-gray-500 p-2">{item.food_name}</td>
                <td className="border border-gray-500 p-2">{item.food_where}</td>
                <td className="border border-gray-500 p-2">
                  {item.food_pay }
                </td>
                <td className="border border-gray-500 p-2 text-center">
                  {new Date(item.created_at).toLocaleString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
                </td>
                <td className="border border-gray-500 p-2 text-center">
                    <Link href={`/editkinkun/${item.id}`} className="text-green-500">
                        แก้ไข
                    </Link>                    
                    {' '}|{' '}
                    <button className="cursor-pointer text-red-500"
                            onClick={ ()=>handleDeleteClick(item.id, item.food_image_url) } >
                        ลบ  
                    </button>                    
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {/* ส่วนปุ่มกลับไปหน้าแรก */}
        <Link href={'/'} className="mt-3 text-blue-500 hover:underline" >
            ออกจากการใช้งาน
        </Link>
      </div>
 
      {/* แสดง Footer */}
      <FooterSAU />
    </>
  );
}