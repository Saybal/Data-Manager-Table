import Image from "next/image";
import styles from "./page.module.css";
import DataTableManager from "./DataTableManager";

export default function Home() {
  return (
    <div>
      <DataTableManager/>
    </div>
  );
}
