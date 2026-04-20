"use client";
 
import logoimg from "@/assets/burger.png";
import FooterSAU from "@/components/FooterSAU";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { supabase } from "@/services/supabaseClient";
import Swal from "sweetalert2";
 
export default function Page() {
  const { id } = useParams();
  const router = useRouter();
 
  const [food_name, setFoodName] = useState<string>("");
  const [food_where, setFoodWhere] = useState<string>("");
  const [food_pay, setFoodPay] = useState<number>(0);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [oldImageUrl, setOldImageUrl] = useState<string | null>(null); // เก็บ URL เดิมไว้เพื่อลบ
  
 
  // 1. ดึงข้อมูลเดิมมาแสดง
  useEffect(() => {
    const fetchTask = async () => {
      const { data, error } = await supabase
        .from("kinkun_tb")
        .select("*")
        .eq("id", id)
        .single();
 
      if (error) {
        Swal.fire("Error", "ไม่สามารถดึงข้อมูลได้", "error");
        return;
      }
 
      setFoodName(data.food_name);
      setFoodWhere(data.food_where);
      setFoodPay(data.food_pay);
      setImagePreview(data.image_url);
      setOldImageUrl(data.image_url); // เก็บ URL รูปเดิมไว้ลบภายหลัง
    };
    fetchTask();
  }, [id]);
 
  const handleSelectImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };
 
  const handleUpdateClick = async () => {
    // --- ส่วนที่ 1: Validation (ตรวจสอบค่าว่างเหมือนโค้ดชุดที่ 2) ---
    if (!food_name.trim() || !food_where.trim()) {
      Swal.fire("คำเตือน", "กรุณากรอกชื่ออาหารและสถานที่", "warning");
      return;
    }
 
    let currentImageUrl = imagePreview;
 
    // --- ส่วนที่ 2: จัดการรูปภาพ (ถ้ามีการเลือกรูปใหม่) ---
    if (imageFile) {
      // 2.1 ลบรูปเก่าออกจาก Storage (ถ้ามีรูปเดิมอยู่)
      if (oldImageUrl) {
        const oldFileName = oldImageUrl.split("/").pop()?.split("?")[0];
        if (oldFileName) {
          await supabase.storage.from("task_bk").remove([oldFileName]);
        }
      }
 
      // 2.2 อัปโหลดรูปใหม่
      const newFileName = `${Date.now()}_${imageFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from("kinkun_bk")
        .upload(newFileName, imageFile);
 
      if (uploadError) {
        Swal.fire("Error", "ไม่สามารถอัปโหลดรูปใหม่ได้", "error");
        return;
      }
 
      // 2.3 รับ URL รูปใหม่
      const { data } = supabase.storage
        .from("kinkun_bk")
        .getPublicUrl(newFileName);
      currentImageUrl = data.publicUrl;
    }
 
    // --- ส่วนที่ 3: อัปเดตข้อมูลลง Database ---
    const { error: updateError } = await supabase
      .from("kinkun_tb")
      .update({
        food_name: food_name,
        food_where: food_where,
        food_pay: food_pay,
        image_url: currentImageUrl,
      })
      .eq("id", id);
 
    if (updateError) {
      Swal.fire("Error", "บันทึกข้อมูลไม่สำเร็จ", "error");
    } else {
      await Swal.fire({
        title: "สำเร็จ",
        text: "แก้ไขข้อมูลเรียบร้อยแล้ว",
        icon: "success",
        confirmButtonText: "ตกลง",
      });
      router.push("/showallkinkun");
    }
  };
 
  return (
    <>
      <div className="w-3/5 mt-20 p-10 shadow-xl mx-auto border border-gray-400 rounded-xl flex flex-col justify-center items-center">
        <Image src={logoimg} alt="logo" width={100} height={100} />
        <h1 className="mt-5 text-2xl font-bold text-blue-700">
          Kinkun APP(Supabase)
        </h1>
        <h1 className="mt-3 text-lg text-blue-700">แก้ไขอาหาร</h1>
 
        <div className="w-full flex flex-col mt-5">
          <h1>ชื่ออาหาร</h1>
          <input
            value={food_name}
            onChange={(e) => setFoodName(e.target.value)}
            type="text"
            className="p-2 border border-gray-700 rounded mt-1 mb-2"
          />
          <h1>สถานที่</h1>
          <textarea
            value={food_where}
            onChange={(e) => setFoodWhere(e.target.value)}
            className="p-2 border border-gray-700 rounded mt-1 mb-3"
            rows={1}
          ></textarea>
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
 
        <div className="w-full flex flex-col mt-5">
          <h1>อัปโหลดรูป</h1>
          <input
            id="selectImage"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleSelectImage}
          />
          <label
            htmlFor="selectImage"
            className="py-2 px-4 cursor-pointer bg-blue-600 hover:bg-blue-800 text-white rounded mt-1 mb-2 w-30 text-center"
          >
            เลือกรูปภาพ
          </label>
          {imagePreview && (
            <Image src={imagePreview} alt="preview" width={150} height={150} />
          )}
        </div>
        <button
          onClick={handleUpdateClick} // เพิ่ม onClick ให้ทำงาน
          className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded mt-5 cursor-pointer"
        >
          บันทึกการแก้ไข
        </button>
 
        <Link
          href="/showallkinkun"
          className="mt-3 text-blue-500 hover:text-blue-700 underline"
        >
          กลับไปหน้าแสดงอาหารทั้งหมด
        </Link>
      </div>
      <FooterSAU />
    </>
  );
}