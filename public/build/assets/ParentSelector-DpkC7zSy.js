import{j as t}from"./app-xiSvK28M.js";import{L as g}from"./label-PXmPqvfC.js";import{f as u}from"./navigationUtils-CKPExuN1.js";function y({navigation:a,value:i,onChange:d,excludeId:l,label:c="Asosiy element (ixtiyoriy)",description:s="Agar element boshqa element ichida bo'lishi kerak bo'lsa, asosiy elementni tanlang",placeholder:m="🏠 Asosiy element sifatida",required:r=!1,disabled:f=!1,showHierarchy:n=!0,className:x=""}){const o=u(a).filter(e=>!l||e.id!==l);return a.length===0?null:t.jsxs("div",{className:x,children:[t.jsxs(g,{htmlFor:"parent",className:"mb-2 block",children:[c,r&&t.jsx("span",{className:"ml-1 text-red-500",children:"*"})]}),t.jsxs("select",{id:"parent",value:i,onChange:e=>d(e.target.value),disabled:f,required:r,className:`
                    flex h-10 w-full items-center justify-between rounded-md border
                    border-input bg-background px-3 py-2 text-sm
                    ring-offset-background
                    focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
                    disabled:cursor-not-allowed disabled:opacity-50
                    dark:bg-gray-800 dark:border-gray-700
                `,children:[t.jsx("option",{value:"",children:m}),o.map(e=>t.jsxs("option",{value:e.id.toString(),children:[n&&"  ".repeat(e.level),n&&e.level>0&&"└─ ",e.title]},e.id))]}),s&&t.jsx("p",{className:"mt-2 text-xs text-gray-500 dark:text-gray-400",children:s}),o.length===0&&t.jsx("p",{className:"mt-2 text-xs text-yellow-600 dark:text-yellow-400",children:"Hozircha boshqa elementlar mavjud emas"})]})}export{y as P};
