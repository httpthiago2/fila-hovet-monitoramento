'use client';

import { FilaService } from "@/service/filaService";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";


import filaHovetLogo from '../public/logo_hovet.jpg';
import SenhaComponent from "./_senha";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

type SenhaProps = {
  id: number;
  codigo: string;
  nomePet: string;
  nomeTutor: string;
  nomeFila: string;
  tipoSenha: 'REGULAR' | 'PRIORIDADE';
  situacao: 'PENDENTE_ATENDIMENTO' | 'ATENDIDA' | 'ENCAMINHADA';
  ordem: number;
  dataCriacao: string;
};

type VisualizarFilaProps = {
  id: string;
  nome: string;
  sala: string;
  senhaAtual: SenhaProps;
  senhasAnteriores: SenhaProps[];
  proximasSenhas: SenhaProps[];
};

function FilaMonitoramentoPage() {
  const [filas, setFilas] = useState<VisualizarFilaProps[]>([]);
  const [dataAtual, setDataAtual] = useState<Date>(new Date());
  const filaService = new FilaService();
  const mesesPorExtenso = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

  const getDataFormatada = () => `${dataAtual.getDate()} de ${mesesPorExtenso[dataAtual.getMonth()]}`;

 
  const filaTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const atualizarFilas = async () => {
    const filasAtualizadas = (await filaService.visualizarTodasFilas()).data;
    setFilas(filasAtualizadas);
  };

  const pollingFila = async () => {
    await atualizarFilas();
    filaTimeoutRef.current = setTimeout(pollingFila, 1000);
  };

  useEffect(() => {
    const interval = setInterval(() => setDataAtual(new Date()), 1000);
    atualizarFilas();
    pollingFila();
    return () => {
      if (filaTimeoutRef.current) clearTimeout(filaTimeoutRef.current);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="w-full">
      <div className="header p-10 mb-5 flex flex-row justify-between items-center">
        <Image
          alt="Logo Hospital Veterinário UFRA"
          src={filaHovetLogo}
          width={300}
          height={200}
        />
        <span className="text-4xl text-black">Monitoramento de Filas</span>
        <div className="flex flex-col text-black">
          <span className="text-4xl">
            {`${dataAtual.getHours().toString().padStart(2,'0')}:${dataAtual.getMinutes().toString().padStart(2,'0')}:${dataAtual.getSeconds().toString().padStart(2,'0')}`}
          </span>
          <span className="text-4xl">{getDataFormatada()}</span>
        </div>
      </div>

      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={16}
        slidesPerView={2}
        slidesPerGroup={2}
        direction="horizontal"   
        pagination={{ clickable: true }}
        centeredSlidesBounds
        loop={true} 
        autoplay={{  
          delay: 10000,
          disableOnInteraction: false,
          pauseOnMouseEnter: false
        }}
      >
        {filas.map((fila) => (
          <SwiperSlide key={fila.id}>
            <div className="p-6 max-w-5xl mx-auto bg-white rounded shadow h-full">
              <h2 className="text-3xl font-bold mb-4 text-black text-center">
                {fila.nome} - Sala {fila.sala}
              </h2>

              <div className="mb-6">
                <h3 className="text-2xl font-semibold text-gray-800 mb-2">Senha Atual</h3>
                {fila.senhaAtual ? (
                  <SenhaComponent dados={fila.senhaAtual} />
                ) : (
                  <p className="text-gray-500">Nenhuma senha em atendimento.</p>
                )}
              </div>

              <div>
                <h3 className="text-2xl font-semibold text-gray-800 mb-2">Últimas Senhas</h3>
                {fila.senhasAnteriores.length > 0 ? (
                  fila.senhasAnteriores.map((senha) => (
                    <SenhaComponent key={senha.id} dados={senha} />
                  ))
                ) : (
                  <p className="text-gray-500">Sem senhas anteriores.</p>
                )}
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

export default FilaMonitoramentoPage;
