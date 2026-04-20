"use client"
 
import logoimg from "@/assets/burger.png";
import FooterSAU from "@/components/FooterSAU";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Swal from "sweetalert2";
import { supabase } from "@/services/supabaseClient";
import { useRouter } from "next/navigation";
 
export default function Page() {
  const router = useRouter();
 
  //สร้าง state เพื่อจัดการกับข้อมูลใน component
  const [food_name, setFoodName] = useState<string>('');
  const [food_where, setFoodWhere] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null); //เก็บตัวรูปที่เลือก
  const [imagePreview, setImagePreview] = useState<string | null>(null); //เก็บที่อยู่ของรูปที่จะแสดง
    const [food_pay, setFoodPay] = useState<number>(0.00);
  
 
  //ฟังก์ชันเลือกรูป และแสดงรูป
  const handleSelectImage = (e: React.ChangeEvent<HTMLInputElement>)=>{      
      const file = e.target.files?.[0]; //e.target.files?.[0] คือ รูปที่เลือก
 
      if(file){
        setImageFile(file); //เอารูปกำหนดให้กับ imaageFile
        setImagePreview(URL.createObjectURL(file)); //เอาตำแหน่งรูปกำหนดให้กับ imagePreview
      }
  }
 
  //ฟังก์ชันบันทึกข้อมูลเพื่อส่งรูปไป storage:bucket(kinkun_bk) และบันทึกข้อมูลไปยัง database:table(kinkun_tb)
  const handleSaveClick = async () => {
    try {
      //Validate UI
      if (
        food_name === '' ||
        food_where === '' ||
        imageFile === null ||
        isNaN(food_pay) ||
        food_pay <= 0
      ) {
        Swal.fire({
          title: 'คำเตือน',
          text: 'กรุณาตรวจสอบการป้อนข้อมูล และเลือกรูปภาพ',
          icon: 'warning',
          confirmButtonText: 'ตกลง',
        })
        return;
      }

      //อัปโหลดรูปไปยัง storage:bucket(kinkun_bk) และ Get image url ของรูปเพื่อไปใช้บันทึกลง database
      let image_url = ''; //ตัวแปรเก็บที่อยู่รูป
      const new_file_name = `${Date.now()}_${imageFile.name}`; //เปลี่ยนชื่อรูป

      //อัปโหลด
      const { error: uploadError } = await supabase
        .storage
        .from('kinkun_bk')
        .upload(new_file_name, imageFile, {
          cacheControl: '3600',
          upsert: false,
          contentType: imageFile.type,
        });

      if (uploadError) {
        Swal.fire({
          title: 'เกิดข้อผิดพลาด',
          text: uploadError.message || 'ไม่สามารถอัปโหลดรูปได้',
          icon: 'error',
          confirmButtonText: 'ตกลง',
        });
        return;
      }

      //ไปเอา image url ของรูปที่อัปโหลด
      const { data } = await supabase
        .storage
        .from('kinkun_bk')
        .getPublicUrl(new_file_name);

      if (!data?.publicUrl) {
        Swal.fire({
          title: 'เกิดข้อผิดพลาด',
          text: 'ไม่สามารถดึง URL รูปภาพได้',
          icon: 'error',
          confirmButtonText: 'ตกลง',
        });
        return;
      }

      image_url = data.publicUrl;

      //บันทึกข้อมูลไปยัง database:table(kinkun_tb)
      const { error: error1 } = await supabase
        .from('kinkun_tb')
        .insert({
          food_name: food_name,
          food_where: food_where,
          food_pay: food_pay,
          food_image_url: image_url,
        });

      if (error1) {
        Swal.fire({
          title: 'เกิดข้อผิดพลาด',
          text: 'กรุณาลองใหม่อีกครั้ง',
          icon: 'error',
          confirmButtonText: 'ตกลง',
        });
        return;
      }

      Swal.fire({
        title: 'ผลการทำงาน',
        text: 'บันทึกข้อมูลเรียบร้อย',
        icon: 'success',
        confirmButtonText: 'ตกลง',
      });

      //แล้วย้อนกลับไปหน้า /showallkinkun
      router.push('/showallkinkun');
    } catch (error: any) {
      console.error('Supabase upload failed:', error);
      Swal.fire({
        title: 'เกิดข้อผิดพลาด',
        text: error?.message || 'Failed to fetch. ตรวจสอบการเชื่อมต่อเครือข่าย หรือค่า Supabase URL/KEY',
        icon: 'error',
        confirmButtonText: 'ตกลง',
      });
    }
  }

  return (
    <>
      <div className="w-3/5 mt-20 p-10 shadow-xl mx-auto mb-10
                      border border-gray-400 rounded-xl
                      flex flex-col justify-center items-center">
        
 
        {/* แสดงชื่อแอปฯ + การทำงาน */}
        <h1 className="mt-5 text-2xl font-bold text-blue-700">
          Kinkun APP(Supabase)
        </h1>
        <h1 className="mt-3 text-lg text-blue-700">
            เพิ่มข้อมูลการกิน
        </h1>
        {/* แสดงรูปจาก assets ในโปรเจ็กต์ */}
        <Image src={logoimg} alt="logo" width={100} height={100} loading="eager" />
 
        {/* ส่วนของการป้อนงาน และรายละเอียดงาน */}
        <div className="w-full flex flex-col mt-5">
            <h1>กินอะไร</h1>
            <input type="text" value={food_name} onChange={(e) => setFoodName(e.target.value)}
                   className="p-2 border border-gray-700 rounded mt-1 mb-2 "
                   placeholder="เช่น Pizza"/>
            <h1>กินที่ไหน</h1>
            <textarea
                value={food_where} onChange={(e)=>setFoodWhere(e.target.value)}
                className="p-2 border border-gray-700 rounded mt-1 mb-2"
                rows={1} placeholder="เช่น KFC หนองแขม">
            </textarea>
            <h1>กินไปเท่าไหร่ (บาท)</h1>
            <input
                type="number"
                inputMode="numeric"
                pattern="\d*"
                min={0}
                step="1"
                value={food_pay}
                onChange={(e) => setFoodPay(Number(e.target.value))}
                className="p-2 border border-gray-700 rounded mt-1 mb-2"
                placeholder="เช่น 100"
            />
        </div>
 
        {/* ส่วนเลือกรูป และแสดงรูป */}
        <div  className="w-full flex flex-col mt-5">
            <h1>อัปโหลดรูป</h1>
            <input id="selectImage" type="file" accept="image/*"  
                   className="hidden" onChange={handleSelectImage}/>
            <label htmlFor="selectImage"
                   className="px-4 py-2 bg-blue-600 text-white
                              rounded mt-1 mb-2 w-30 text-center">
                เลือกรูป
            </label>
            {/* แสดงรูป */}
            {
                //ตรวจสอบว่ามีการเลือกรูปหรือไม่จาก imagePreview
                imagePreview &&
                <img
                    src={imagePreview}
                    alt="preview"
                    style={{ maxWidth: '100%', maxHeight: '150px', borderRadius: '0.375rem' }}
                />
            }
        </div>
 
        
 
        {/* ส่วนปุ่มบันทึกงานใหม่ */}
        <button onClick={handleSaveClick}
                className="w-full px-4 py-2 bg-blue-500 text-white
                        hover:bg-blue-600 rounded mt-5 cursor-pointer">
            บันทึกการกิน
        </button>
 
        {/* ส่วนปุ่มกลับไปหน้า /showallkinkun */}
        <Link href={'/showallkinkun'} className="mt-3 text-blue-500" >
            กลับไปหน้าแสดงข้อมูลการกิน
        </Link>
      </div>
 
      {/* ส่วนของ Footer */}
      <FooterSAU />
    </>
  );
}