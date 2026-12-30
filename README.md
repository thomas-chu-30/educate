# 理科複習本

用 Astro + Starlight 做成的複習網站，用來記錄國小到高中的數學、物理、化學難題。

目前第一個主題是國小數學的時鐘：給一個時間點，過一段時間之後，時間會走到哪裡。

## 本機預覽

```bash
npm install
npm run dev
```

開發伺服器起來後，打開 [http://localhost:4321/educate/](http://localhost:4321/educate/)。

## 新增一則難題

1. 在對應科目資料夾新增 `.md` 或 `.mdx`：
   - 國小數學：`src/content/docs/math/elementary/`
   - 國中數學：`src/content/docs/math/junior/`
   - 高中數學：`src/content/docs/math/senior/`
   - 物理：`src/content/docs/physics/`
   - 化學：`src/content/docs/chemistry/`
2. 每一頁建議寫：當時卡在哪裡、觀念、例題、練習。
3. 若要出現在左側目錄，到 `astro.config.mjs` 的 `sidebar` 補上連結。
4. 推到 `main` 後，GitHub Actions 會自動部署到 GitHub Pages。

預定網址：https://thomas-chu-30.github.io/educate/

## 指令

| 指令 | 說明 |
| --- | --- |
| `npm run dev` | 本機預覽 |
| `npm run build` | 產出靜態網站到 `dist/` |
| `npm run preview` | 預覽建置結果 |
