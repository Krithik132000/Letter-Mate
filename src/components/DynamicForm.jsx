import FormField from './FormField';
export default function DynamicForm({fields,data,onChange,errors}){return <div className="dynamic-grid">{[...fields].sort((a,b)=>(a.displayOrder||0)-(b.displayOrder||0)).map(f=><FormField key={f.key} field={f} value={data[f.key]} onChange={onChange} error={errors[f.key]}/>)}</div>}
